import json

file_path = r"c:\Users\LENOVO\Downloads\hi-hello-main\hi-hello-main\QuestionBank\json\ssc_cgl_mains\ssc_cgl_mains_test1.json"
with open(file_path, "r", encoding="utf-8") as f:
    data = json.load(f)

for q in data:
    if "Current Instruction Register" in str(q):
        print("Question text:")
        print(repr(q.get("question")))
        print("\nExplanation:")
        print(repr(q.get("explanation")))
        break
