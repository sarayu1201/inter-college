import os
import sys
import json
import hashlib
import argparse
from pymongo import MongoClient

def get_legacy_category(exam_type):
    exam_lower = str(exam_type).lower()
    if "ssc" in exam_lower:
        return "SSC Exams"
    elif "rrb" in exam_lower or "rail" in exam_lower:
        return "RRB & Railways"
    elif "appsc" in exam_lower or "tspsc" in exam_lower or "state" in exam_lower:
        return "State Exams"
    elif "neet" in exam_lower or "jee" in exam_lower:
        return "NEET / JEE"
    elif "upsc" in exam_lower or "civil" in exam_lower:
        return "UPSC / Civil"
    else:
        return "Bank & Insurance"

def get_cbt_exam_type(category):
    if category == "SSC Exams":
        return "SSC"
    elif category == "RRB & Railways":
        return "RRB"
    elif category == "State Exams":
        return "APPSC Groups"
    elif category == "UPSC / Civil":
        return "UPSC"
    elif category == "NEET / JEE":
        return "NEET / JEE"
    else:
        return "Banking"

def import_questions(json_path, mongo_uri, db_name="kr_academy", sub_type_arg="SSC CGL Prelims - Test 1"):
    if not os.path.exists(json_path):
        print(f"Error: JSON file not found at {json_path}")
        sys.exit(1)

    print(f"Reading JSON data from {json_path}...")
    with open(json_path, "r", encoding="utf-8") as f:
        try:
            questions_list = json.load(f)
        except Exception as e:
            print(f"Error parsing JSON file: {e}")
            sys.exit(1)

    if not isinstance(questions_list, list):
        print("Error: JSON root must be a list of question objects.")
        sys.exit(1)

    print(f"Connecting to MongoDB...")
    try:
        client = MongoClient(mongo_uri)
        db = client[db_name]
        questions_col = db["questions"]
        # Ensure unique index on unique_id and content_hash
        questions_col.create_index("unique_id", unique=True)
        questions_col.create_index("content_hash", unique=True)
    except Exception as e:
        print(f"Database connection error: {e}")
        sys.exit(1)

    success_count = 0
    duplicate_count = 0
    error_count = 0

    print(f"Processing and importing {len(questions_list)} questions...")
    for idx, q in enumerate(questions_list):
        try:
            q_id = q.get("id")
            exam = q.get("exam", "General")
            year = q.get("year", 2025)
            subject = q.get("subject")
            question_text = q.get("question")
            correct_ans = q.get("correctAnswer")
            options = q.get("options", [])

            # Validation checks
            if q_id is None or not subject or question_text is None or not correct_ans or len(options) < 2:
                print(f"Skipping index {idx}: Missing critical fields (id, subject, question, correctAnswer, or options).")
                error_count += 1
                continue

            # Generate unique_id
            clean_exam = "".join(c for c in str(exam) if c.isalnum()).upper()
            clean_subject = "".join(c for c in str(subject) if c.isalnum()).upper()
            clean_subtype = "".join(c for c in str(sub_type_arg) if c.isalnum()).upper()
            unique_id = f"{clean_exam}_{year}_{clean_subtype}_{clean_subject}_Q{q_id}"

            # Calculate content_hash
            raw_options = "".join([str(opt.get("text", "") or "") for opt in options])
            raw_content = (question_text or "") + raw_options
            content_hash = hashlib.sha256(raw_content.encode("utf-8")).hexdigest()[:16]

            # Map options list
            mapped_options = [opt.get("text", "") for opt in options]

            # Correct option index
            opt_letter = str(correct_ans).strip().upper()
            correct_idx = 0
            if opt_letter == 'B': correct_idx = 1
            elif opt_letter == 'C': correct_idx = 2
            elif opt_letter == 'D': correct_idx = 3

            legacy_category = get_legacy_category(exam)
            cbt_exam_type = get_cbt_exam_type(legacy_category)

            # Prepare schema doc
            doc = {
                'unique_id': unique_id,
                'content_hash': content_hash,
                'display_question_number': q_id,
                'course': exam,
                'exam_type': cbt_exam_type,
                'sub_type': sub_type_arg,
                'paper_name': sub_type_arg,
                'subject': subject,
                'chapter': q.get('topic', ''),
                'topic': q.get('topic', ''),
                'difficulty': q.get('difficulty', 'Medium'),
                'question_type': 'multiple_choice',
                'question': question_text,
                'options': mapped_options,
                'correct_option': opt_letter,
                'correct_answer': opt_letter,
                'explanation': q.get('explanation', ''),
                'question_image': q.get('questionImage', '') or '',
                'option_images': [opt.get("image", "") or "" for opt in options],
                'created_at': "2026-07-13 19:30:00",
                'updated_at': "2026-07-13 19:30:00",
                
                # Legacy fields for backward compatibility
                'category': legacy_category,
                'section': subject,
                'q': question_text,
                'correct': correct_idx,
                'question_number': q_id,
                'source_file': f"{exam}_{year}_Mock",
                'correct_letter': opt_letter,
                'status': 'ok',
                'is_mock_eligible': True
            }

            # Check if unique_id exists (if so, overwrite it to update questions)
            if questions_col.find_one({"unique_id": unique_id}):
                questions_col.replace_one({"unique_id": unique_id}, doc)
                duplicate_count += 1
                success_count += 1
                continue

            # Check if content_hash exists (if so, overwrite it to update questions)
            existing_hash = questions_col.find_one({"content_hash": content_hash})
            if existing_hash:
                questions_col.replace_one({"content_hash": content_hash}, doc)
                duplicate_count += 1
                success_count += 1
                continue

            questions_col.insert_one(doc)
            success_count += 1

        except Exception as e:
            print(f"Error processing question index {idx}: {e}")
            error_count += 1

    print("\n=== IMPORT COMPLETE ===")
    print(f"Successfully Imported: {success_count}")
    print(f"Duplicates Skipped:   {duplicate_count}")
    print(f"Errors Skipped:       {error_count}")
    print("=======================")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Import structured Question Bank JSON into MongoDB")
    parser.add_argument("--file", required=True, help="Path to the JSON file to import")
    parser.add_argument("--mongo_uri", default="mongodb://localhost:27017/test", help="MongoDB Connection URI")
    parser.add_argument("--db", default="kr_academy", help="Database name")
    parser.add_argument("--sub_type", default="SSC CGL Prelims - Test 1", help="Sub-type/mock name")
    args = parser.parse_args()

    import_questions(args.file, args.mongo_uri, args.db, args.sub_type)
