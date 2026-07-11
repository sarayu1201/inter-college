import json
import random
import re
import sys
from pathlib import Path

# Reconfigure stdout to use utf-8
sys.stdout.reconfigure(encoding='utf-8')

def validate_sample():
    # Load questions from generated parser output files
    q_files = ["output.json", "test_out.json"]
    all_questions = []
    
    for f_name in q_files:
        p = Path(f_name)
        if p.exists():
            with open(p, "r", encoding="utf-8") as f:
                data = json.load(f)
                all_questions.extend(data.get("questions", []))
                
    if not all_questions:
        print("No questions found to sample. Make sure output.json and test_out.json exist.")
        return

    print(f"Total available questions from V2 output files: {len(all_questions)}")
    
    # Set seed for reproducibility of sample validation
    random.seed(42)
    sample_size = min(100, len(all_questions))
    sample = random.sample(all_questions, sample_size)
    
    valid_count = 0
    failures = []
    
    print(f"Validating random sample of {sample_size} questions...")
    
    for idx, q in enumerate(sample):
        q_num = q.get("question_number")
        page = q.get("page")
        text = q.get("question", "")
        options = q.get("options", [])
        answer = q.get("answer", "")
        
        q_errors = []
        
        # 1. Question text is not empty and matches expected length
        if not text.strip():
            q_errors.append("Question text is empty")
        elif len(text.strip()) < 10:
            q_errors.append("Question text is too short")
            
        # 2. Options exist and count is valid (expecting 4 options for SSC CGL, at least 2)
        if not options:
            q_errors.append("No options found")
        elif len(options) < 2:
            q_errors.append(f"Too few options: {len(options)}")
            
        # 3. Option order and keys are correct (A, B, C, D...)
        expected_ids = ["A", "B", "C", "D", "E"][:len(options)]
        actual_ids = [opt.get("id", "").upper() for opt in options]
        if actual_ids != expected_ids:
            q_errors.append(f"Option order mismatch: expected {expected_ids}, got {actual_ids}")
            
        # 4. No duplicate options
        opt_texts = [opt.get("text", "").strip() for opt in options]
        if len(opt_texts) != len(set(opt_texts)):
            q_errors.append("Duplicate option texts found")
            
        # 5. Correct answer exists in options
        if not answer:
            q_errors.append("Correct answer is empty")
        elif answer.upper() not in actual_ids:
            q_errors.append(f"Correct answer '{answer}' not in options {actual_ids}")
            
        # 6. No merged questions (e.g. text containing patterns like "Q.47" or "47. ")
        # Exclude current question number itself from search
        other_q_markers = re.findall(r"\b(?:Q\.)?(\d+)\b[.)]", text)
        other_q_numbers = [int(num) for num in other_q_markers if int(num) != q_num]
        if other_q_numbers:
            q_errors.append(f"Potential merged questions detected (found other numbers: {other_q_numbers})")
            
        # 7. No missing lines in options (all option texts must be non-empty)
        for opt in options:
            if not opt.get("text", "").strip():
                q_errors.append(f"Option {opt.get('id')} has empty text")
                
        if not q_errors:
            valid_count += 1
        else:
            failures.append({
                "index": idx,
                "q_num": q_num,
                "page": page,
                "text_snippet": text[:60] + "...",
                "errors": q_errors
            })
            
    accuracy = (valid_count / sample_size) * 100.0
    print("\n=== SAMPLE VALIDATION REPORT ===")
    print(f"Total Sampled: {sample_size}")
    print(f"Successfully Validated: {valid_count}")
    print(f"Failed Validation: {len(failures)}")
    print(f"Measured Ingestion Accuracy: {accuracy:.1f}%")
    
    if failures:
        print("\nDetail of Failures:")
        for f in failures:
            print(f"- Q.{f['q_num']} on Page {f['page']}: {', '.join(f['errors'])} ({f['text_snippet']})")

if __name__ == "__main__":
    validate_sample()
