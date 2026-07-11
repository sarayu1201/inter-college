import json
from collections import Counter

with open("output.json", "r", encoding="utf-8") as f:
    data = json.load(f)

errors = []
for q in data["questions"]:
    if q.get("status") == "needs_review":
        errors.extend(q.get("validation_errors", []))

print("--- DISTINCT REVIEW REASONS ---")
for k, v in Counter(errors).items():
    print(f"{k}: {v}")
