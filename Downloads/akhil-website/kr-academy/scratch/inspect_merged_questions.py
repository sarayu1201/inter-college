import json
import os
import re

json_path = "output.json"
if not os.path.exists(json_path):
    print("output.json not found!")
    exit(1)

with open(json_path, "r", encoding="utf-8") as f:
    data = json.load(f)

questions = data.get("questions", [])
print(f"Total Questions parsed in output.json: {len(questions)}")

flagged = []
for q in questions:
    text = q.get("question", "")
    # Find numbers followed by dot or paren
    matches = re.findall(r"\b(?:Q\.)?(\d+)[.)]\s", text)
    # Filter out matches if they are just option numbers or decimals
    # Also ignore if it's the start number of the question itself (e.g. Q.1)
    cleaned_matches = []
    for m in matches:
        num = int(m)
        # If it matches the question number, it's fine
        if num == q.get("question_number"):
            continue
        cleaned_matches.append(num)

    if len(cleaned_matches) > 0:
        flagged.append((q.get("question_number"), text, cleaned_matches))

print(f"\nTotal questions flagged by math-sensitive regex: {len(flagged)}")
for q_num, text, matches in flagged[:10]:
    print(f"\n--- Q.{q_num} (Flagged numbers: {matches}) ---")
    print(text)
