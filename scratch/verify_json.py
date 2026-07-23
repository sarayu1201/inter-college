import json
import os

files = [
    r"c:\Users\LENOVO\Downloads\hi-hello-main\hi-hello-main\QuestionBank\json\ssc_chsl_tier2_papers\ssc_chsl_tier2_paper1.json",
    r"c:\Users\LENOVO\Downloads\hi-hello-main\hi-hello-main\QuestionBank\json\ssc_chsl_tier2_papers\ssc_chsl_tier2_paper2.json"
]

for idx, path in enumerate(files, 1):
    print(f"\nVerifying Paper {idx} ({os.path.basename(path)})...")
    if not os.path.exists(path):
        print("Error: file does not exist.")
        continue

    try:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
        print("Success: JSON is valid!")
        print(f"Number of questions: {len(data)}")
        
        # Check subjects and keys
        subjects = {}
        for q_idx, q in enumerate(data):
            subj = q.get("subject")
            subjects[subj] = subjects.get(subj, 0) + 1
            
            # Verify required keys
            required = ["id", "exam", "year", "subject", "question", "options", "correctAnswer", "explanation", "marks", "negativeMarks"]
            for key in required:
                if key not in q:
                    print(f"Question {q_idx+1} (ID: {q.get('id')}) is missing key: {key}")
                    
            # Verify options
            opts = q.get("options", [])
            if len(opts) != 4:
                print(f"Question {q_idx+1} (ID: {q.get('id')}) does not have 4 options (found {len(opts)}).")
                
        print(f"Subject distribution: {subjects}")
    except Exception as e:
        print(f"Error parsing JSON: {e}")
