import pdfplumber
import os

folder = r"unprocessed_inputs\ssc-pdf-backup"
for filename in os.listdir(folder):
    if filename.endswith(".pdf"):
        filepath = os.path.join(folder, filename)
        with pdfplumber.open(filepath) as pdf:
            for idx, page in enumerate(pdf.pages):
                text = page.extract_text()
                if "three taps" in text.lower():
                    print(f"Found 'three taps' in {filename} page {idx + 1}!")
