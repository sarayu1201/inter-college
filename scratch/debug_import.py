import os
import json
import hashlib
import dns.resolver
from pymongo import MongoClient

resolver = dns.resolver.Resolver(configure=False)
resolver.nameservers = ['8.8.8.8', '1.1.1.1']

mongo_uri = "mongodb+srv://allampallivinaya_db_user:sarayu%40akhil2509@cluster0.l1t116x.mongodb.net/kr_academy?appName=Cluster0"
client = MongoClient(mongo_uri)
db = client["kr_academy"]
questions_col = db["questions"]

file_path = r"c:\Users\LENOVO\Downloads\hi-hello-main\hi-hello-main\QuestionBank\json\ssc_cgl_mains\ssc_cgl_mains_test1.json"
with open(file_path, "r", encoding="utf-8") as f:
    questions_list = json.load(f)

subject_mapping = {
    "Mathematical Abilities": "Quantitative Aptitude",
    "Reasoning and General Intelligence": "General Intelligence",
    "English Language and Comprehension": "English Language",
    "General Awareness": "General Awareness",
    "Computer Knowledge Module": "Computer Knowledge",
    "Computer Knowledge": "Computer Knowledge"
}

print("Debugging CGL Mains Test 1 matching:")
for idx in range(5):
    q = questions_list[idx]
    q_id = q.get("id")
    year = q.get("year", 2022)
    raw_subj = q.get("subject")
    subject = subject_mapping.get(raw_subj, raw_subj)
    question_text = q.get("question")
    options = q.get("options", [])
    
    clean_exam = "SSCCGL"
    clean_subject = "".join(c for c in str(subject) if c.isalnum()).upper()
    unique_id = f"{clean_exam}_MAINS_{year}_{clean_subject}_Q{q_id}"

    raw_options = "".join([str(opt.get("text", "") or "") for opt in options])
    raw_images = (q.get("questionImage", "") or "") + "".join([str(opt.get("image", "") or "") for opt in options])
    raw_content = (question_text or "") + raw_options + raw_images
    content_hash = hashlib.sha256(raw_content.encode("utf-8")).hexdigest()[:16]

    print(f"\nQ{q_id}: unique_id={unique_id}, content_hash={content_hash}")
    
    by_uid = questions_col.find_one({"unique_id": unique_id})
    if by_uid:
        print(f"- Found match by unique_id! Existing sub_type: {by_uid.get('sub_type')}, unique_id: {by_uid.get('unique_id')}")
    
    by_hash = questions_col.find_one({"content_hash": content_hash})
    if by_hash:
        print(f"- Found match by content_hash! Existing sub_type: {by_hash.get('sub_type')}, unique_id: {by_hash.get('unique_id')}")
