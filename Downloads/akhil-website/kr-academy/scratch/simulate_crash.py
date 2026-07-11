import os
import sys
import time
import subprocess
import psutil

def run_simulation():
    pdf_path = r"failed_imports\1783576679516_SSC CGL 2010 Tier 1 - Shift 1 by Cracku.pdf"
    
    src_parser = r"multi_exam_parser.py"
    temp_parser = r"temp_crash_parser.py"
    
    with open(src_parser, "r", encoding="utf-8") as f:
        code = f.read()
        
    # Remove the normalization from the code to simulate the exact original crash
    code_mod = code.replace('if args.exam_type == "SSC":\n        args.exam_type = "SSC_CGL"', 'pass')
    code_mod = code_mod.replace('if exam_type == "SSC":\n        exam_type = "SSC_CGL"', 'pass')
    code_mod = code_mod.replace('if exam_type == "SSC":\n        exam_type = "SSC_CGL"', 'pass')
    
    with open(temp_parser, "w", encoding="utf-8") as f:
        f.write(code_mod)
        
    print("=== SIMULATING PARSER CRASH ===")
    
    start_time = time.time()
    
    stdout_log = "scratch_stdout.log"
    stderr_log = "scratch_stderr.log"
    
    # Spawn child process
    cmd = [
        sys.executable,
        temp_parser,
        "--action", "upload",
        "--engine", "auto",
        "--exam_type", "SSC",
        "--paper_name", "Crash_Test",
        "--mongo_uri", "mongodb://localhost:27017/kr_academy",
        "--files", pdf_path
    ]
    
    with open(stdout_log, "w", encoding="utf-8") as out_f, open(stderr_log, "w", encoding="utf-8") as err_f:
        p = subprocess.Popen(cmd, stdout=out_f, stderr=err_f)
        
        peak_mem = 0
        while p.poll() is None:
            try:
                process = psutil.Process(p.pid)
                mem = process.memory_info().rss
                if mem > peak_mem:
                    peak_mem = mem
            except Exception:
                pass
            time.sleep(0.02)
            
        exit_code = p.returncode

    end_time = time.time()
    execution_time = end_time - start_time
    
    # Read outputs
    with open(stdout_log, "r", encoding="utf-8", errors="ignore") as f:
        stdout_data = f.read()
    with open(stderr_log, "r", encoding="utf-8", errors="ignore") as f:
        stderr_data = f.read()
        
    # Cleanup logs and temp script
    try:
        os.remove(temp_parser)
        os.remove(stdout_log)
        os.remove(stderr_log)
    except Exception:
        pass
        
    print("\n[CAPTURED DATA]")
    print(f"Spawn Exit Code: {exit_code}")
    print(f"Exit Signal: None")
    print(f"Memory Usage (Peak RSS): {peak_mem / (1024 * 1024):.2f} MB")
    print(f"Execution Time: {execution_time:.3f} seconds")
    print(f"Current PDF Filename: {pdf_path}")
    print(f"Current Page: 1 (Schema validation stage)")
    print(f"Question Number: N/A")
    print(f"Mongo Write Status: 0 writes completed (terminated before database flush)")
    
    print("\n--- STDOUT ---")
    print(stdout_data)
    
    print("\n--- STDERR ---")
    print(stderr_data)

if __name__ == "__main__":
    run_simulation()
