import os
import shutil
import subprocess

print("Setting up parser test...")

# Directories
base_dir = "c:/Users/LENOVO/Downloads/akhil-website/exam_parser"
test_input_dir = os.path.join(base_dir, "test_input")
output_dir = os.path.join(base_dir, "output_json")

os.makedirs(test_input_dir, exist_ok=True)

# Copy a PDF file to test_input
source_pdf = "c:/Users/LENOVO/Downloads/MongoDB_Exam_Answers.pdf"
dest_pdf = os.path.join(test_input_dir, "MongoDB_Exam_Answers.pdf")

if os.path.exists(source_pdf):
    shutil.copyfile(source_pdf, dest_pdf)
    print(f"Copied {source_pdf} to {dest_pdf}")
else:
    print(f"Source PDF {source_pdf} not found.")
    # Fallback to check other PDF files in Downloads
    downloads_files = os.listdir("c:/Users/LENOVO/Downloads")
    pdfs = [f for f in downloads_files if f.lower().endswith(".pdf")]
    if pdfs:
        fallback_pdf = os.path.join("c:/Users/LENOVO/Downloads", pdfs[0])
        shutil.copyfile(fallback_pdf, dest_pdf)
        print(f"Copied fallback PDF {fallback_pdf} to {dest_pdf}")
    else:
        print("No PDF files found in Downloads to test!")
        exit(1)

# Clean output folder first
if os.path.exists(output_dir):
    for f in os.listdir(output_dir):
        if f.endswith(".json"):
            os.remove(os.path.join(output_dir, f))

# Run parser script
print("Running parser_script.py...")
cmd = [
    "python",
    os.path.join(base_dir, "parser_script.py"),
    "--input_dir", "test_input",
    "--exam_type", "TEST_EXAM",
    "--sub_type", "TEST_SUBTYPE"
]

result = subprocess.run(cmd, cwd=base_dir, capture_output=True, text=True)

print("Exit Code:", result.returncode)
print("Stdout:\n", result.stdout)
print("Stderr:\n", result.stderr)

# Check if JSON file was created
json_files = [f for f in os.listdir(output_dir) if f.endswith(".json")]
print(f"JSON Files generated in output_json: {json_files}")
if json_files:
    print("SUCCESS! Output JSON is generated successfully!")
else:
    print("FAILED! No JSON files were generated.")
