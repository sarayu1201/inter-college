import re
import fitz  # PyMuPDF
import pdfplumber

class QuestionsParser:
    def __init__(self):
        # Hardcoded regex patterns for the single standardized format
        self.question_start_pattern = re.compile(r'^\s*(\d+)[\.\)\:\-]\s*(.*)', re.IGNORECASE | re.DOTALL)
        self.option_marker_pattern = re.compile(r'(?:^|\s|\()([A-D]|[a-d])[\.\)\]\:\-\s]')

    def clean_text(self, text):
        if not text:
            return ""
        # Remove common PDF garbage patterns (headers, footers, URLs, page counts)
        text = re.sub(r'(?i)Page \d+ of \d+|http[s]?://\S+|www\.\S+|Copyright\s*©.*', '', text)
        lines = [line.strip() for line in text.split("\n")]
        # Filter empty lines
        lines = [l for l in lines if l]
        return "\n".join(lines)

    def extract_text_from_pdf(self, pdf_path):
        """
        Extracts raw text from PDF using pdfplumber as primary and fitz as secondary fallback.
        """
        text = ""
        try:
            with pdfplumber.open(pdf_path) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n\n"
        except Exception as e:
            print(f"[QuestionsParser] pdfplumber failed: {e}. Falling back to PyMuPDF.")
            text = ""
            
        if not text.strip():
            try:
                doc = fitz.open(pdf_path)
                for page in doc:
                    text += page.get_text() + "\n\n"
            except Exception as e:
                print(f"[QuestionsParser] PyMuPDF failed: {e}")
                
        return text

    def split_into_question_blocks(self, text):
        """
        Splits the raw text into distinct question text blocks.
        """
        # Look for matches where a line starts with a number followed by a period, paren, or colon
        matches = list(re.finditer(r'(?:^|\n)\s*(\d+)[\.\)\:\-]\s+', text))
        if not matches:
            return []

        blocks = []
        for i in range(len(matches)):
            start = matches[i].start()
            end = matches[i+1].start() if i + 1 < len(matches) else len(text)
            block = text[start:end].strip()
            if block:
                blocks.append(block)
                
        return blocks

    def parse_question_block(self, block_text):
        """
        Parses a single question block and splits it into:
        - display_question_number
        - question_text
        - options (exactly 4)
        """
        block_text = block_text.strip()
        first_line_match = self.question_start_pattern.match(block_text)
        if not first_line_match:
            return None
        
        q_num = int(first_line_match.group(1))
        content = first_line_match.group(2).strip()
        
        # Find all option markers in the question block content
        opt_markers = [
            (m.start(), m.group(1).upper(), m.end())
            for m in re.finditer(r'(?:^|\s|\()([A-D]|[a-d])[\.\)\]\:\-\s]', content)
        ]
        
        options = {}
        q_text = content
        
        if len(opt_markers) >= 4:
            opt_markers.sort(key=lambda x: x[0])
            seq = []
            for m in opt_markers:
                if m[1] == 'A' and not seq:
                    seq.append(m)
                elif m[1] == 'B' and len(seq) == 1:
                    seq.append(m)
                elif m[1] == 'C' and len(seq) == 2:
                    seq.append(m)
                elif m[1] == 'D' and len(seq) == 3:
                    seq.append(m)
                    
            if len(seq) == 4:
                q_text = content[:seq[0][0]].strip()
                options['A'] = content[seq[0][2]:seq[1][0]].strip()
                options['B'] = content[seq[1][2]:seq[2][0]].strip()
                options['C'] = content[seq[2][2]:seq[3][0]].strip()
                options['D'] = content[seq[3][2]:].strip()
                
        if not options or len(options) < 4:
            # Fallback block parsing
            lines = content.split('\n')
            q_lines = []
            current_opt = None
            opt_text = { 'A': '', 'B': '', 'C': '', 'D': '' }
            
            for line in lines:
                l_strip = line.strip()
                m_opt = re.match(r'^\s*[\(\[]?([A-D]|[a-d])[\.\)\]\:\-\s]\s*(.*)', l_strip, re.IGNORECASE)
                if m_opt:
                    current_opt = m_opt.group(1).upper()
                    if current_opt in opt_text:
                        opt_text[current_opt] = m_opt.group(2).strip()
                else:
                    if current_opt:
                        opt_text[current_opt] += " " + l_strip
                    else:
                        q_lines.append(line)
            
            if all(opt_text.values()):
                q_text = "\n".join(q_lines).strip()
                options = { k: v.strip() for k, v in opt_text.items() }

        # Return structured block dict
        return {
            'display_question_number': q_num,
            'question': q_text,
            'options': [options.get('A', ''), options.get('B', ''), options.get('C', ''), options.get('D', '')]
        }

    def parse(self, pdf_path):
        """
        Runs the full Questions parsing logic.
        Validates duplicate display question numbers inside the PDF text before return.
        """
        raw_text = self.extract_text_from_pdf(pdf_path)
        cleaned_text = self.clean_text(raw_text)
        blocks = self.split_into_question_blocks(cleaned_text)
        
        parsed_questions = []
        q_nums = []
        for block in blocks:
            res = self.parse_question_block(block)
            if res:
                q_num = res['display_question_number']
                q_nums.append(q_num)
                parsed_questions.append(res)
                
        # Strict check for duplicate question numbers before merge
        if len(q_nums) != len(set(q_nums)):
            duplicates = [n for n in set(q_nums) if q_nums.count(n) > 1]
            raise ValueError(f"Duplicate question numbers detected in Questions PDF: {duplicates}. Import aborted.")
            
        # Sort by display question number to maintain sequence
        parsed_questions.sort(key=lambda x: x.get('display_question_number', 0))
        return parsed_questions
