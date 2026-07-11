import pdfplumber
import os

root_folder = "unprocessed_inputs"
for root, dirs, files in os.walk(root_folder):
    for filename in files:
        if filename.endswith(".pdf"):
            filepath = os.path.join(root, filename)
            try:
                with pdfplumber.open(filepath) as pdf:
                    for idx, page in enumerate(pdf.pages):
                        text = page.extract_text()
                        if text and "three taps" in text.lower():
                            print(f"Found 'three taps' in {filepath} page {idx + 1}!")
                            break
            except Exception as e:
                pass
print("Search complete.")
