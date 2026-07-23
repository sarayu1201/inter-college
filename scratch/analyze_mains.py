import json
import os

file_path = r"c:\Users\LENOVO\Downloads\hi-hello-main\hi-hello-main\QuestionBank\json\ssc_cgl_mains\ssc_cgl_mains_test1.json"

if not os.path.exists(file_path):
    print("File not found.")
    exit(1)

with open(file_path, "r", encoding="utf-8") as f:
    data = json.load(f)

print(f"Total questions: {len(data)}")

subjects = {}
for q in data:
    sub = q.get("subject", "Unknown")
    subjects[sub] = subjects.get(sub, 0) + 1

print("\nQuestions per subject:")
for sub, count in subjects.items():
    print(f"- {sub}: {count}")

print("\nFirst question sample structure:")
print(json.dumps(data[0], indent=2))
