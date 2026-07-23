import os
import json

files = [
    r"c:\Users\LENOVO\Downloads\hi-hello-main\hi-hello-main\QuestionBank\json\ssc_cgl_prelims\sc_cgl_tier1_test3.json",
    r"c:\Users\LENOVO\Downloads\hi-hello-main\hi-hello-main\QuestionBank\json\ssc_cgl_prelims\sc_cgl_tier1_test4.json",
    r"c:\Users\LENOVO\Downloads\hi-hello-main\hi-hello-main\QuestionBank\json\ssc_cgl_prelims\sc_cgl_tier1_test5.json",
    r"c:\Users\LENOVO\Downloads\hi-hello-main\hi-hello-main\QuestionBank\json\ssc_cgl_prelims\sc_cgl_tier1_test6.json",
    r"c:\Users\LENOVO\Downloads\hi-hello-main\hi-hello-main\QuestionBank\json\ssc_cgl_prelims\sc_cgl_tier1_test7.json",
    r"c:\Users\LENOVO\Downloads\hi-hello-main\hi-hello-main\QuestionBank\json\ssc_cgl_prelims\sc_cgl_tier1_test8.json",
    r"c:\Users\LENOVO\Downloads\hi-hello-main\hi-hello-main\QuestionBank\json\ssc_cgl_prelims\sc_cgl_tier1_test9.json"
]

subject_mapping = {
    "Reasoning": "General Intelligence",
    "General Intelligence & Reasoning": "General Intelligence",
    "General Intelligence": "General Intelligence",
    "English": "English Language",
    "English Language": "English Language",
    "English Language & Comprehension": "English Language",
    "Quantitative Aptitude": "Quantitative Aptitude",
    "General Awareness": "General Awareness"
}

for path in files:
    if not os.path.exists(path):
        print(f"File not found: {path}")
        continue
        
    print(f"Cleaning {os.path.basename(path)}...")
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
        
    modified = False
    for q in data:
        # Align subject
        old_subj = q.get("subject")
        new_subj = subject_mapping.get(old_subj)
        if new_subj and old_subj != new_subj:
            q["subject"] = new_subj
            modified = True
            
        # Ensure correct option keys
        for opt in q.get("options", []):
            if "id" not in opt or not opt["id"]:
                print(f"Warning: Question {q.get('id')} option is missing ID.")
                
        # Ensure marks are CGL Tier 1 standard: 2 marks, 0.5 negative
        if q.get("marks") != 2:
            q["marks"] = 2
            modified = True
        if q.get("negativeMarks") != 0.5:
            q["negativeMarks"] = 0.5
            modified = True

    if modified:
        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        print(f"Successfully cleaned and saved {os.path.basename(path)}")
    else:
        print(f"No changes needed for {os.path.basename(path)}")
print("All files cleaned successfully!")
