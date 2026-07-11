import json

with open("output.json", "r", encoding="utf-8") as f:
    data = json.load(f)

missing_options = 0
no_answer = 0
both = 0
for q in data["questions"]:
    errs = q.get("validation_errors", [])
    if "MISSING_OPTION" in errs and "NO_ANSWER" in errs:
        both += 1
    elif "MISSING_OPTION" in errs:
        missing_options += 1
    elif "NO_ANSWER" in errs:
        no_answer += 1

print(f"Total Questions: {len(data['questions'])}")
print(f"Accepted: {data['metrics']['accepted']}")
print(f"Needs Review: {data['metrics']['needs_review']}")
print(f"Missing Options Only: {missing_options}")
print(f"No Answer Only: {no_answer}")
print(f"Both Missing Options and No Answer: {both}")
