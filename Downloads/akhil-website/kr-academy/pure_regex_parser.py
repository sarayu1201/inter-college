import os
import re
import json
import docx
from pathlib import Path
from pymongo import UpdateOne, MongoClient

# MongoDB Connection
MONGO_URI = "mongodb+srv://allampallivinaya_db_user:sarayu%40akhil2509@cluster0.l1t116x.mongodb.net/kr_academy?appName=Cluster0"

def extract_full_text(doc):
    full_text = []
    for element in doc.element.body:
        if element.tag.endswith('p'):
            p = docx.text.paragraph.Paragraph(element, doc)
            text = p.text.strip()
            if text:
                full_text.append(text)
        elif element.tag.endswith('tbl'):
            table = docx.table.Table(element, doc)
            for row in table.rows:
                for cell in row.cells:
                    for paragraph in cell.paragraphs:
                        text = paragraph.text.strip()
                        if text:
                            full_text.append(text)
    return "\n\n".join(full_text)

def parse_docx_file(file_path):
    doc = docx.Document(file_path)
    text_block = extract_full_text(doc)

    # 1. Parse Solutions Section
    solutions = {}
    sol_matches = list(re.finditer(r'S(\d+)\.\s*(?:Ans\.\((\w)\)|Ans\.\s*\((\w)\))', text_block, re.IGNORECASE))
    
    for i, match in enumerate(sol_matches):
        q_num = int(match.group(1))
        ans_letter = (match.group(2) or match.group(3)).upper()
        
        start_pos = match.end()
        end_pos = sol_matches[i+1].start() if i + 1 < len(sol_matches) else len(text_block)
        explanation_chunk = text_block[start_pos:end_pos].strip()
        explanation_chunk = re.sub(r'^(Sol\.|Ans\.)\s*', '', explanation_chunk, flags=re.IGNORECASE).strip()
        
        solutions[q_num] = {
            "correct_letter": ans_letter,
            "explanation": explanation_chunk
        }

    # 2. Parse Questions Section
    q_matches = list(re.finditer(r'\bQ(\d+)\.', text_block))
    parsed_questions = []

    for i, match in enumerate(q_matches):
        q_num = int(match.group(1))
        start_pos = match.start()
        
        end_pos = q_matches[i+1].start() if i + 1 < len(q_matches) else len(text_block)
        sol_idx = text_block.find("S1. Ans", start_pos)
        if sol_idx != -1 and sol_idx < end_pos:
            end_pos = sol_idx
            
        q_block = text_block[start_pos:end_pos].strip()
        
        opt_matches = list(re.finditer(r'\(([a-e])\)', q_block, re.IGNORECASE))
        options = []
        question_text = q_block
        
        if opt_matches:
            question_text = q_block[:opt_matches[0].start()].strip()
            question_text = re.sub(r'^Q\d+\.\s*', '', question_text).strip()
            
            for j, opt_match in enumerate(opt_matches):
                opt_id = opt_match.group(1).upper()
                opt_start = opt_match.end()
                opt_end = opt_matches[j+1].start() if j + 1 < len(opt_matches) else len(q_block)
                opt_text = q_block[opt_start:opt_end].strip()
                options.append(opt_text)

        sol = solutions.get(q_num, {"correct_letter": "A", "explanation": ""})
        
        # Determine correct index
        correct_letter = sol["correct_letter"]
        correct_idx = ["A", "B", "C", "D", "E"].index(correct_letter) if correct_letter in ["A", "B", "C", "D", "E"] else 0
        if correct_idx == -1:
            correct_idx = 0

        # Section Grouping
        section_name = "English Language"
        if q_num <= 30:
            section_name = "English Language"
        elif 30 < q_num <= 65:
            section_name = "Quantitative Aptitude"
        else:
            section_name = "Reasoning Ability"

        parsed_questions.append({
            "question_number": q_num,
            "q": question_text,
            "options": options,
            "correct": correct_idx,
            "correct_letter": correct_letter,
            "explanation": sol["explanation"],
            "section": section_name
        })

    return parsed_questions

def main():
    print("[Ingest] Connecting to MongoDB...")
    client = MongoClient(MONGO_URI)
    db = client.kr_academy
    questions_col = db.questions

    input_dir = Path("unprocessed_inputs/bulk-queue")
    progress_file = Path("upload_progress.json")

    progress_data = {}
    if progress_file.exists():
        with open(progress_file, "r", encoding="utf-8") as pf:
            progress_data = json.load(pf)

    files_to_process = [
        f for f in input_dir.iterdir()
        if f.is_file() and f.suffix.lower() == ".docx"
    ]

    print(f"[Ingest] Found {len(files_to_process)} docx files to process.")

    success_count = 0
    for file in files_to_process:
        print(f"\n[Ingest] Processing: {file.name}")
        try:
            questions = parse_docx_file(file)
            print(f"  Parsed {len(questions)} questions.")

            if not questions:
                print("  No questions found. Skipping.")
                continue

            bulk_ops = []
            for q in questions:
                # Upsert query based on question text and source file
                bulk_ops.append(UpdateOne(
                    {"q": q["q"], "source_file": file.name},
                    {"$set": {
                        "category": "Bank & Insurance",
                        "section": q["section"],
                        "q": q["q"],
                        "options": q["options"],
                        "correct": q["correct"],
                        "correct_letter": q["correct_letter"],
                        "explanation": q["explanation"],
                        "exam_type": "Bank & Insurance",
                        "sub_type": "SBI PO",
                        "question_number": q["question_number"],
                        "source_file": file.name,
                        "is_mock_eligible": True,
                        "is_quiz_only": False
                    }},
                    upsert=True
                ))

            if bulk_ops:
                res = questions_col.bulk_write(bulk_ops)
                print(f"  Successfully upserted to MongoDB (Upserted: {res.upserted_count}, Modified: {res.modified_count}).")

            progress_data[file.name] = "SUCCESS"
            success_count += 1

            # Delete the source docx file
            file.unlink()
            print(f"  Deleted source file: {file.name}")

        except Exception as e:
            print(f"  Error processing file: {e}")
            progress_data[file.name] = f"FAILED: {str(e)}"

        # Save progress
        with open(progress_file, "w", encoding="utf-8") as pf:
            json.dump(progress_data, pf, indent=2)

    print(f"\n[Ingest] Completed pure regex parser run. Processed {success_count} files successfully.")
    client.close()

if __name__ == "__main__":
    main()
