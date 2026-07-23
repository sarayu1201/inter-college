import os
import re
import json
import shutil
import subprocess

# Paths
root_dir = r"c:\Users\LENOVO\Downloads\hi-hello-main\hi-hello-main"
json_dir = os.path.join(root_dir, "QuestionBank", "json")

print("=== 1. Restoring Clean SBI Clerk JSONs from Root ===")
for i in range(1, 11):
    src_name = f"sbi_clerk_test_{i}.json"
    src_path = os.path.join(root_dir, src_name)
    dst_path = os.path.join(json_dir, "sbi_clerk_prelims", src_name)
    if os.path.exists(src_path):
        shutil.copy(src_path, dst_path)
        print(f"Copied {src_name} to sbi_clerk_prelims/")
    else:
        print(f"Warning: Clean root file {src_name} not found.")

print("\n=== 2. Restoring Clean IBPS PO JSONs from Root ===")
for i in range(1, 11):
    src_name = f"ibpspo_prelims test_{i}.json"
    dst_name = f"ibpspo_test_{i}.json"
    src_path = os.path.join(root_dir, src_name)
    dst_path = os.path.join(json_dir, "ibps_po_prelims", dst_name)
    if os.path.exists(src_path):
        shutil.copy(src_path, dst_path)
        print(f"Copied {src_name} to ibps_po_prelims/{dst_name}")
    else:
        print(f"Warning: Clean root file {src_name} not found.")

# Regex to match sequences of backslashes and dollar signs (containing at least one dollar sign)
# Example matches: \\$$, \\\\$$, $$$$, \\\\$, etc.
corrupted_math_pat = re.compile(r'[\\$]+')

def sanitize_value(val):
    if not isinstance(val, str):
        return val
    
    # Define replacement function
    def repl(match):
        text = match.group(0)
        if '$' in text:
            # It is a corrupted LaTeX/math delimiter, replace with standard $
            return '$'
        return text
    
    # Perform replacement
    sanitized = corrupted_math_pat.sub(repl, val)
    return sanitized

def process_item(item):
    if isinstance(item, dict):
        return {k: process_item(v) for k, v in item.items()}
    elif isinstance(item, list):
        return [process_item(x) for x in item]
    elif isinstance(item, str):
        return sanitize_value(item)
    return item

print("\n=== 3. Recursively Sanitizing Other JSON Files ===")
# Walk through the directories
for dirpath, _, filenames in os.walk(json_dir):
    # Skip folders we just restored from clean templates (they are already clean)
    if "sbi_clerk_prelims" in dirpath or "ibps_po_prelims" in dirpath:
        continue
    
    for filename in filenames:
        if filename.endswith(".json"):
            file_path = os.path.join(dirpath, filename)
            print(f"Sanitizing: {os.path.relpath(file_path, root_dir)}")
            
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                
                # Sanitize recursively
                sanitized_data = process_item(data)
                
                # Write back
                with open(file_path, 'w', encoding='utf-8') as f:
                    json.dump(sanitized_data, f, indent=2, ensure_ascii=False)
            except Exception as e:
                print(f"Error sanitizing {filename}: {e}")

print("\n=== 4. Re-importing Sanity-Checked Questions into MongoDB Atlas ===")
importer_script = os.path.join(root_dir, "QuestionBank", "python", "import_all_papers.py")

if os.path.exists(importer_script):
    try:
        res = subprocess.run(["python", importer_script], cwd=root_dir, capture_output=True, text=True)
        print(res.stdout)
        if res.stderr:
            print("Importer Stderr Output:\n", res.stderr)
        if res.returncode == 0:
            print("MongoDB Atlas question database was successfully updated!")
        else:
            print(f"Error: Importer script exited with code {res.returncode}")
    except Exception as e:
        print(f"Failed to execute database importer: {e}")
else:
    print(f"Error: Importer script not found at {importer_script}")

print("\nDatabase cleanup process completed!")
