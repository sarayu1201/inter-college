import sys
import os

# Add backend directory to path
backend_dir = r"C:\Users\LENOVO\Downloads\akhil-website\hi-hello\backend"
sys.path.insert(0, backend_dir)

from multi_exam_parser_v2 import ParserEngine

docx_path = r"C:\Users\LENOVO\Downloads\akhil-website\kr-academy\unprocessed_inputs\bulk-queue\sbi-po-prelims-2019.docx"

if not os.path.exists(docx_path):
    print(f"Error: Target DOCX not found at {docx_path}!")
    sys.exit(1)

print(f"--- Running ParserEngine V2 on {os.path.basename(docx_path)} ---")

try:
    engine = ParserEngine()
    questions, metrics = engine.parse_pdf(docx_path)
    
    print("\n=== PARSE METRICS ===")
    print(f"Publisher: {metrics.publisher}")
    print(f"Strategy: {metrics.strategy}")
    print(f"Processing Time: {metrics.processing_time_ms:.2f}ms")
    print(f"Total Questions Parsed: {len(questions)}")

    print("\n=== SAMPLE QUESTIONS ===")
    sample_indices = [0, 5, 10, 25, 42, 53, 58, 68, 78, 84, 94]
    for idx in sample_indices:
        if idx < len(questions):
            q = questions[idx]
            print(f"\nQuestion #{q.question_number} (Page {q.page}, Section: {q.subject}):")
            print(f"Q: {q.question[:120]}...")
            print("Options:")
            for opt in q.options:
                correct_marker = " [CORRECT]" if opt.is_correct else ""
                print(f"  ({opt.id}) {opt.text[:60]}{correct_marker}")
            print(f"Parsed Answer: {q.answer}")
            print(f"Document Type: {getattr(q, 'document_type', 'N/A')}")
            print(f"Strategy: {q.parser_used}")
            print("-" * 50)
            
    print("\nSUCCESS: DOCX parser validation completed successfully!")
    
except Exception as e:
    import traceback
    print(f"\nERROR: Parsing failed with exception: {e}")
    traceback.print_exc()
    sys.exit(1)
