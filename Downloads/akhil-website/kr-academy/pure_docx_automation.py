import os
import re
import shutil
import docx
from pathlib import Path
from pymongo import MongoClient

# MongoDB Connection
MONGO_URI = "mongodb+srv://allampallivinaya_db_user:sarayu%40akhil2509@cluster0.l1t116x.mongodb.net/kr_academy?appName=Cluster0"

def extract_paragraphs_and_sections(doc):
    paragraphs_data = []
    current_section = "English Language"
    
    # helper to check section update
    def check_section_update(text):
        nonlocal current_section
        clean_text = text.strip().lower()
        if "quantitative aptitude" in clean_text or "numerical ability" in clean_text:
            current_section = "Quantitative Aptitude"
        elif "reasoning ability" in clean_text or "general intelligence" in clean_text or "reasoning" in clean_text:
            current_section = "Reasoning Ability"
        elif "english language" in clean_text or "english comprehension" in clean_text:
            current_section = "English Language"
            
    for element in doc.element.body:
        if element.tag.endswith('p'):
            p = docx.text.paragraph.Paragraph(element, doc)
            text = p.text.strip()
            if text:
                check_section_update(text)
                paragraphs_data.append((text, current_section))
        elif element.tag.endswith('tbl'):
            table = docx.table.Table(element, doc)
            for row in table.rows:
                for cell in row.cells:
                    for paragraph in cell.paragraphs:
                        text = paragraph.text.strip()
                        if text:
                            check_section_update(text)
                            paragraphs_data.append((text, current_section))
                            
    return paragraphs_data

def extract_options(q_text):
    valid_ids = ["a", "b", "c", "d", "e"]
    options = []
    
    # 1. Try lookahead regex
    opt_pattern = r'\(([a-eA-E])\)\s*(.*?)(?=\s*\([a-eA-E]\)|\n\s*Q\d+|\n\s*Directions|$)'
    opt_matches = list(re.finditer(opt_pattern, q_text, re.DOTALL))
    
    for match in opt_matches:
        opt_id = match.group(1).lower()
        opt_text = match.group(2).strip()
        opt_text = re.sub(r'\s+$', '', opt_text)
        if len(opt_text) >= 2:
            options.append({
                "id": opt_id,
                "text": opt_text
            })
            
    # 2. Fallback: split horizontally
    if len(options) < 5:
        horizontal_options = []
        tokens = re.split(r'\(([a-eA-E])\)', q_text)
        if len(tokens) >= 3:
            for idx in range(1, len(tokens), 2):
                opt_id = tokens[idx].lower()
                opt_text = tokens[idx+1].strip()
                opt_text = re.split(r'\s*\([a-eA-E]\)', opt_text)[0].strip()
                if len(opt_text) >= 2:
                    if not any(o["id"] == opt_id for o in horizontal_options):
                        horizontal_options.append({
                            "id": opt_id,
                            "text": opt_text
                        })
            if len(horizontal_options) >= len(options):
                options = horizontal_options

    # 3. Compile exactly 5 options sorted
    unique_options = []
    seen_ids = set()
    for opt in options:
        if opt["id"] in valid_ids and opt["id"] not in seen_ids:
            unique_options.append(opt)
            seen_ids.add(opt["id"])
            
    while len(unique_options) < 5:
        for vid in valid_ids:
            if vid not in seen_ids:
                unique_options.append({
                    "id": vid,
                    "text": f"Option {vid.upper()}"
                })
                seen_ids.add(vid)
                break
                
    unique_options.sort(key=lambda o: valid_ids.index(o["id"]))
    return unique_options[:5]

def parse_docx_file(file_path):
    doc = docx.Document(file_path)
    paras_data = extract_paragraphs_and_sections(doc)
    full_text = "\n\n".join([item[0] for item in paras_data])
    
    # 1. Split into Questions and Solutions
    divider_pattern = r'\n+(?:Solutions|Answer\s+Key|Answers\s+Key|Ans\.)\b|\n+Answers?\s*\n+'
    divider_match = re.search(divider_pattern, full_text, re.IGNORECASE)
    if divider_match:
        questions_block = full_text[:divider_match.start()].strip()
        solutions_block = full_text[divider_match.start():].strip()
    else:
        questions_block = full_text
        solutions_block = ""
        
    # 2. Parse Solutions Block
    solutions = {}
    sol_matches = list(re.finditer(r'S(\d+)\.\s*(?:Ans\.\((\w)\)|Ans\.\s*\((\w)\))\s*(.*?)(?=(?:S\d+\.\s*Ans\.)|$)', solutions_block, re.DOTALL | re.IGNORECASE))
    
    if not sol_matches and solutions_block:
        sol_matches = list(re.finditer(r'S(\d+)\.\s*(?:Ans\.\((\w)\)|Ans\.\s*\((\w)\))\s*(.*?)(?=(?:S\d+\.\s*Ans\.)|$)', full_text, re.DOTALL | re.IGNORECASE))

    for match in sol_matches:
        q_num = int(match.group(1))
        ans_letter = (match.group(2) or match.group(3)).upper()
        explanation = match.group(4).strip()
        explanation = re.sub(r'^(Sol\.|Ans\.)\s*', '', explanation, flags=re.IGNORECASE).strip()
        solutions[q_num] = {
            "correct_letter": ans_letter,
            "explanation": explanation
        }

    # 3. Parse Questions Block
    q_matches = list(re.finditer(r'\bQ(\d+)\.', questions_block, re.IGNORECASE))
    
    questions = []
    latest_passage_text = ""
    current_section = "English Language"
    
    for idx, match in enumerate(q_matches):
        q_num = int(match.group(1))
        start_pos = match.start()
        end_pos = q_matches[idx+1].start() if idx + 1 < len(q_matches) else len(questions_block)
        
        # Check in-between text for section boundaries and directions
        prev_end = q_matches[idx-1].end() if idx > 0 else 0
        in_between_text = questions_block[prev_end:start_pos].strip()
        
        if in_between_text:
            lines = [l.strip() for l in in_between_text.split("\n") if l.strip()]
            for line in lines:
                line_lower = line.lower().strip()
                if re.search(r'^english(\s+language|\s+comprehension)?$', line_lower):
                    current_section = "English Language"
                    latest_passage_text = ""
                elif re.search(r'^(quantitative\s+aptitude|numerical\s+ability)$', line_lower):
                    current_section = "Quantitative Aptitude"
                    latest_passage_text = ""
                elif re.search(r'^(reasoning\s+ability|general\s+intelligence(\s+&\s+reasoning)?)$', line_lower):
                    current_section = "Reasoning Ability"
                    latest_passage_text = ""
                    
            in_between_lower = in_between_text.lower()
            if "directions" in in_between_lower or len(in_between_text) > 80:
                cleaned_lines = []
                for l in lines:
                    l_lower = l.lower().strip()
                    is_header = re.search(r'^english(\s+language|\s+comprehension)?$', l_lower) or \
                                re.search(r'^(quantitative\s+aptitude|numerical\s+ability)$', l_lower) or \
                                re.search(r'^(reasoning\s+ability|general\s+intelligence(\s+&\s+reasoning)?)$', l_lower)
                    if not is_header and not re.search(r'(page \d+|sbi po prelims|copyright|testzone)', l, re.IGNORECASE):
                        cleaned_lines.append(l)
                latest_passage_text = "\n".join(cleaned_lines).strip()
                
        q_block = questions_block[start_pos:end_pos].strip()
        options = extract_options(q_block)
        
        question_content = q_block
        if options:
            opt_pattern = r'\(([a-eA-E])\)'
            first_opt_match = re.search(opt_pattern, q_block)
            if first_opt_match:
                question_content = q_block[:first_opt_match.start()].strip()
                
        question_content = re.sub(r'^Q\d+\.\s*', '', question_content).strip()
        
        if latest_passage_text and not question_content.startswith(latest_passage_text[:30]):
            question_content = latest_passage_text + "\n\n" + question_content
            
        # Section determination based strictly on question number fallback for Banking PO pattern
        assigned_section = current_section
        if q_num <= 30:
            assigned_section = "English Language"
        elif q_num <= 65:
            assigned_section = "Quantitative Aptitude"
        else:
            assigned_section = "Reasoning Ability"
            
        sol = solutions.get(q_num, {"correct_letter": "A", "explanation": ""})
        correct_letter = sol["correct_letter"]
        correct_idx = ["A", "B", "C", "D", "E"].index(correct_letter) if correct_letter in ["A", "B", "C", "D", "E"] else 0
        
        questions.append({
            "question_number": q_num,
            "q": question_content,
            "options": options,
            "correct": correct_idx,
            "correct_letter": correct_letter,
            "explanation": sol["explanation"],
            "section": assigned_section
        })
        
    return questions

def main():
    print("[Parser] Connecting to MongoDB...")
    client = MongoClient(MONGO_URI)
    db = client.kr_academy
    questions_col = db.questions

    print("[Parser] Purging all old records for sub_type: 'SBI PO Pre'...")
    del_res = questions_col.delete_many({"sub_type": "SBI PO Pre"})
    print(f"  Successfully purged {del_res.deleted_count} old questions.")

    src_dir = Path("c:/Users/LENOVO/Downloads/pdf to word/WORD_FOLDER")
    dest_dir = Path("unprocessed_inputs/bulk-queue")
    dest_dir.mkdir(parents=True, exist_ok=True)

    if src_dir.exists():
        print(f"[Parser] Restoring files from source backup directory: {src_dir}")
        for file in src_dir.iterdir():
            if file.is_file() and file.suffix.lower() == ".docx":
                if not file.name.startswith("~$"):
                    shutil.copy(file, dest_dir / file.name)
        print("  Files restored to queue.")
    else:
        print(f"[Warning] Source directory {src_dir} not found. Operating on existing queue.")

    files_to_process = [
        f for f in dest_dir.iterdir()
        if f.is_file() and f.suffix.lower() == ".docx"
    ]

    print(f"[Parser] Found {len(files_to_process)} docx files in queue to process.")

    success_count = 0
    failed_count = 0

    for file in files_to_process:
        print(f"\n[Parser] Processing: {file.name}")
        try:
            questions = parse_docx_file(file)
            print(f"  Parsed {len(questions)} questions.")

            if not questions:
                print("  No questions found. Skipping.")
                failed_count += 1
                continue

            payload = []
            for q in questions:
                payload.append({
                    "category": "Bank & Insurance",
                    "section": q["section"],
                    "q": q["q"],
                    "options": q["options"],
                    "correct": q["correct"],
                    "correct_letter": q["correct_letter"],
                    "explanation": q["explanation"],
                    "exam_type": "Bank & Insurance",
                    "sub_type": "SBI PO Pre",
                    "question_number": q["question_number"],
                    "source_file": file.name,
                    "is_mock_eligible": True,
                    "is_quiz_only": False
                })

            if payload:
                res = questions_col.insert_many(payload)
                print(f"  Successfully imported {len(res.inserted_ids)} questions safely without AI.")
                success_count += 1
            else:
                failed_count += 1

            file.unlink()
            print(f"  Deleted queue file: {file.name}")

        except Exception as e:
            print(f"  Error processing {file.name}: {e}")
            failed_count += 1

    client.close()
    print(f"\n[Parser] Completed. Success: {success_count}, Failed: {failed_count}")

if __name__ == "__main__":
    main()
