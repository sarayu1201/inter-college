import os
import subprocess
import glob

workspace_root = "c:/Users/Administrator/Downloads/hi-hello-main (1)/hi-hello-main"
os.chdir(workspace_root)

# 1. JSON folders to stage
json_folders = [
    "QuestionBank/json/ibps_po_prelims",
    "QuestionBank/json/sbi_po_prelims",
    "QuestionBank/json/sbi_clerk_prelims",
    "QuestionBank/json/ibps_clerk_prelims",
    "QuestionBank/json/rrb_cbt_1",
    "QuestionBank/json/rrb_cbt_2",
    "QuestionBank/json/rrb_gd",
    "QuestionBank/json/sc_gd"
]

# 2. Image folders/patterns to stage
image_patterns = [
    "QuestionBank/images/ibpspo_test_*",
    "QuestionBank/images/sbipo_test_*",
    "QuestionBank/images/sbiclerk_test_*",
    "QuestionBank/images/ibpsclerk_test_*",
    "QuestionBank/images/rrb_cbt_2",
    "QuestionBank/images/rrb_gd",
    "QuestionBank/images/sbi_po_prelims",
    "QuestionBank/images/ibps po prelims",
    "QuestionBank/images/rrb_ntpc_cbt1_tier1_*",
    "QuestionBank/images/ssc_gd_*"
]

files_to_stage = []

# Add JSON folders
for folder in json_folders:
    if os.path.exists(folder):
        files_to_stage.append(folder)
        print(f"Staging JSON folder: {folder}")
    else:
        print(f"Warning: JSON folder not found: {folder}")

# Add Image folders/patterns
for pattern in image_patterns:
    matched = glob.glob(pattern)
    for m in matched:
        # Convert path to forward slashes for Git compatibility
        m_clean = m.replace("\\", "/")
        files_to_stage.append(m_clean)
        print(f"Staging image path/file: {m_clean}")

# Run git add in chunks or all at once
if files_to_stage:
    # Run git add
    print(f"\nStaging total of {len(files_to_stage)} paths/files in Git...")
    subprocess.check_call(["git", "add"] + files_to_stage)
    print("Staging complete!")
else:
    print("No files to stage.")
