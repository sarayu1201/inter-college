import os
import json
import hashlib
import socket
import dns.resolver
from pymongo import MongoClient

# Configure dnspython resolver with Google & Cloudflare DNS
resolver = dns.resolver.Resolver(configure=False)
resolver.nameservers = ['8.8.8.8', '1.1.1.1']
dns.resolver.default_resolver = resolver

# Backup original getaddrinfo
original_getaddrinfo = socket.getaddrinfo

# Override getaddrinfo to resolve MongoDB hostnames using our custom resolver over UDP
def custom_getaddrinfo(host, port, family=0, type=0, proto=0, flags=0):
    if "mongodb.net" in host:
        try:
            answers = resolver.resolve(host, 'A')
            res = []
            for rdata in answers:
                ip = rdata.address
                try:
                    res.extend(original_getaddrinfo(ip, port, family, type, proto, flags))
                except Exception:
                    pass
            if res:
                return res
        except Exception as e:
            print(f"[DNS Patch] Failed resolving {host} via dnspython: {e}")
    return original_getaddrinfo(host, port, family, type, proto, flags)

socket.getaddrinfo = custom_getaddrinfo

mongo_uri = "mongodb+srv://allampallivinaya_db_user:sarayu%40akhil2509@cluster0.l1t116x.mongodb.net/kr_academy?appName=Cluster0"
db_name = "kr_academy"

subject_mapping = {
    "Reasoning": "Reasoning Ability",
    "General Intelligence & Reasoning": "Reasoning Ability",
    "General Intelligence": "Reasoning Ability",
    "English": "English Language",
    "English Language": "English Language",
    "English Language & Comprehension": "English Language",
    "Quantitative Aptitude": "Quantitative Aptitude",
    "General Awareness": "General Awareness"
}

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

def process_and_import(test_num):
    file_name = f"sc_cgl_tier1_test{test_num}.json"
    json_path = os.path.join(r"c:\Users\LENOVO\Downloads\hi-hello-main\hi-hello-main\QuestionBank\json\ssc_cgl_prelims", file_name)
    sub_type = f"SSC CGL Prelims - Test {test_num}"
    
    if not os.path.exists(json_path):
        print(f"File not found: {json_path}")
        return

    print(f"\nProcessing {file_name} -> {sub_type}...")
    with open(json_path, "r", encoding="utf-8") as f:
        questions_list = json.load(f)

    client = MongoClient(mongo_uri)
    db = client[db_name]
    questions_col = db["questions"]

    # Ensure indexes
    questions_col.create_index("unique_id", unique=True)
    questions_col.create_index("content_hash", unique=True)

    success_count = 0
    duplicate_count = 0
    error_count = 0

    # Clear old collided questions for this test to start fresh
    questions_col.delete_many({"sub_type": sub_type})

    for idx, q in enumerate(questions_list):
        try:
            q_id = q.get("id")
            exam = q.get("exam", "SSC CGL")
            year = q.get("year", 2023)
            raw_subj = q.get("subject")
            subject = subject_mapping.get(raw_subj, raw_subj) # align subject
            question_text = q.get("question")
            correct_ans = q.get("correctAnswer")
            options = q.get("options", [])

            if not q_id or not subject or not question_text or not correct_ans or len(options) < 2:
                print(f"Skipping index {idx}: Missing critical fields.")
                error_count += 1
                continue

            # Generate unique_id including test number to prevent collisions
            clean_exam = "".join(c for c in str(exam) if c.isalnum()).upper()
            clean_subject = "".join(c for c in str(subject) if c.isalnum()).upper()
            unique_id = f"{clean_exam}_T{test_num}_{year}_{clean_subject}_Q{q_id}"

            # content_hash including image filenames to prevent conflict on empty-text image questions
            raw_options = "".join([str(opt.get("text", "") or "") for opt in options])
            raw_images = (q.get("questionImage", "") or "") + "".join([str(opt.get("image", "") or "") for opt in options])
            raw_content = (question_text or "") + raw_options + raw_images
            content_hash = hashlib.sha256(raw_content.encode("utf-8")).hexdigest()[:16]

            mapped_options = [opt.get("text", "") for opt in options]

            opt_letter = str(correct_ans).strip().upper()
            correct_idx = 0
            if opt_letter == 'B': correct_idx = 1
            elif opt_letter == 'C': correct_idx = 2
            elif opt_letter == 'D': correct_idx = 3

            legacy_category = get_legacy_category(exam)
            cbt_exam_type = get_cbt_exam_type(legacy_category)

            doc = {
                'unique_id': unique_id,
                'content_hash': content_hash,
                'display_question_number': q_id,
                'course': exam,
                'exam_type': cbt_exam_type,
                'sub_type': sub_type,
                'paper_name': sub_type,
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

            # Check/Update by unique_id or content_hash
            existing = questions_col.find_one({"unique_id": unique_id})
            if existing:
                questions_col.replace_one({"unique_id": unique_id}, doc)
                duplicate_count += 1
                success_count += 1
            else:
                existing_hash = questions_col.find_one({"content_hash": content_hash})
                if existing_hash:
                    questions_col.replace_one({"content_hash": content_hash}, doc)
                    duplicate_count += 1
                    success_count += 1
                else:
                    questions_col.insert_one(doc)
                    success_count += 1

        except Exception as e:
            print(f"Error at index {idx}: {e}")
            error_count += 1

    print(f"Import results for Test {test_num}: Success={success_count}, Updated/Dup={duplicate_count}, Errors={error_count}")

if __name__ == "__main__":
    # Clear all old CGL Prelims questions from DB to start clean and prevent conflicts
    client = MongoClient(mongo_uri)
    db = client[db_name]
    db["questions"].delete_many({"sub_type": {"$regex": "^SSC CGL Prelims"}})

    for i in range(1, 10):
        process_and_import(i)
