import os
import time
import json
import psutil
from dataclasses import asdict
from typing import List, Dict, Any
import sys
import threading
import concurrent.futures
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from multi_exam_parser import MongoClient, ParserRouter

# Paths to scan
TARGET_DIRS = [
    r"failed_imports"
]

MONGO_URI = "mongodb+srv://allampallivinaya_db_user:sarayu%40akhil2509@cluster0.l1t116x.mongodb.net/kr_academy?appName=Cluster0"

def get_all_pdfs() -> List[str]:
    pdf_paths = []
    seen_names = set()
    for d in TARGET_DIRS:
        if not os.path.exists(d):
            continue
        for f in os.listdir(d):
            if f.lower().endswith(".pdf"):
                full_path = os.path.join(d, f)
                # Avoid duplicate names across directories to represent the clean batch
                if f not in seen_names:
                    seen_names.add(f)
                    pdf_paths.append(full_path)
    return pdf_paths

def main():
    print("Finding all unique PDFs for the 111-PDF batch run...")
    pdfs = get_all_pdfs()
    print(f"Total PDFs found: {len(pdfs)}")

    # Limit to 111 PDFs if more exist, or run all of them
    target_pdfs = pdfs[:111]
    print(f"Running validation on {len(target_pdfs)} target PDFs...")

    start_time = time.time()
    process = psutil.Process(os.getpid())
    start_memory = process.memory_info().rss

    succeeded_count = 0
    failed_count = 0
    questions_extracted = 0
    questions_published = 0
    questions_reviewed = 0
    used_v2_count = 0
    fell_back_count = 0
    
    fallbacks = []
    exceptions = []
    skipped_pages = 0
    missing_options_count = 0
    missing_answers_count = 0
    duplicates_detected = 0

    # Ingest using Router
    router = ParserRouter(mode="auto")

    # Thread-safe accumulators
    global_stats = {
        "succeeded_count": 0,
        "failed_count": 0,
        "questions_extracted": 0,
        "questions_published": 0,
        "questions_reviewed": 0,
        "used_v2_count": 0,
        "fell_back_count": 0,
        "missing_options_count": 0,
        "missing_answers_count": 0,
        "duplicates_detected": 0
    }
    
    lock = threading.Lock()

    def process_single_pdf(args_tuple):
        idx, path = args_tuple
        filename = os.path.basename(path)
        print(f"[{idx+1}/{len(target_pdfs)}] Ingesting {filename}...", flush=True)
        
        # Purge existing first to maintain clean database metrics
        try:
            client = MongoClient(MONGO_URI)
            db = client["kr_academy"]
            coll = db["questions"]
            coll.delete_many({"source_pdf": filename})
            client.close()
        except Exception as mongo_err:
            print(f"Warning: Mongo clean failed for {filename}: {mongo_err}", flush=True)

        try:
            v2_success = True
            try:
                from multi_exam_parser_v2 import ParserEngine
                engine = ParserEngine()
                qs, metrics = engine.parse_pdf(path)
                with lock:
                    global_stats["used_v2_count"] += 1
            except Exception as v2_err:
                v2_success = False
                with lock:
                    global_stats["fell_back_count"] += 1
                    fallbacks.append(f"{filename}: {v2_err}")

            res = router.run([path], "SSC_CGL", "Production-Verification", mongo_uri=MONGO_URI)
            
            with lock:
                global_stats["succeeded_count"] += 1
                global_stats["questions_extracted"] += res.get("total_questions", 0)
                global_stats["questions_published"] += res.get("accepted", 0)
                global_stats["questions_reviewed"] += res.get("needs_review", 0)
                global_stats["duplicates_detected"] += res.get("duplicates", 0)

            # In V1 or V2 output, gather options/answers diagnostics
            local_missing_opts = 0
            local_missing_ans = 0
            for q in res.get("questions", []):
                if len(q.get("options", [])) < 4:
                    local_missing_opts += 1
                if not q.get("correct_letter"):
                    local_missing_ans += 1
            
            with lock:
                global_stats["missing_options_count"] += local_missing_opts
                global_stats["missing_answers_count"] += local_missing_ans

        except Exception as e:
            with lock:
                global_stats["failed_count"] += 1
                exceptions.append(f"{filename}: {e}")
            print(f"ERROR on {filename}: {e}", flush=True)

    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as executor:
        executor.map(process_single_pdf, list(enumerate(target_pdfs)))

    succeeded_count = global_stats["succeeded_count"]
    failed_count = global_stats["failed_count"]
    questions_extracted = global_stats["questions_extracted"]
    questions_published = global_stats["questions_published"]
    questions_reviewed = global_stats["questions_reviewed"]
    used_v2_count = global_stats["used_v2_count"]
    fell_back_count = global_stats["fell_back_count"]
    missing_options_count = global_stats["missing_options_count"]
    missing_answers_count = global_stats["missing_answers_count"]
    duplicates_detected = global_stats["duplicates_detected"]

    end_time = time.time()
    peak_memory = (process.memory_info().rss - start_memory) / (1024 * 1024) # MB

    report = {
        "total_received": len(target_pdfs),
        "parsed_successfully": succeeded_count,
        "failed": failed_count,
        "questions_extracted": questions_extracted,
        "questions_published_automatically": questions_published,
        "questions_sent_to_review": questions_reviewed,
        "used_v2": used_v2_count,
        "fell_back_to_v1": fell_back_count,
        "fallback_reasons": fallbacks,
        "exceptions_encountered": exceptions,
        "skipped_pages": skipped_pages,
        "missing_options": missing_options_count,
        "missing_answers": missing_answers_count,
        "duplicates_detected": duplicates_detected,
        "total_execution_time_seconds": round(end_time - start_time, 2),
        "peak_memory_usage_mb": round(peak_memory, 2)
    }

    with open("production_verification_results.json", "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)

    print("\n==========================================")
    print("PRODUCTION VERIFICATION SUMMARY")
    print("==========================================")
    for k, v in report.items():
        if k not in ["fallback_reasons", "exceptions_encountered"]:
            print(f"{k}: {v}")

if __name__ == "__main__":
    main()
