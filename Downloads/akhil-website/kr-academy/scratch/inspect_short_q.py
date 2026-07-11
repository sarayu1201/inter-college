import json

with open("output.json", "r", encoding="utf-8") as f:
    data = json.load(f)

for q in data["questions"]:
    if "SHORT_QUESTION" in q.get("validation_errors", []):
        print(f"\n--- Q.{q.get('question_number')} (Page {q.get('page')}) ---")
        print(f"Text: {repr(q.get('question'))}")
