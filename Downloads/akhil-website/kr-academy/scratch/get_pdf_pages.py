import pdfplumber
import os

folder = r"unprocessed_inputs\ssc-pdf-backup"
for filename in os.listdir(folder):
    if filename.endswith(".pdf"):
        filepath = os.path.join(folder, filename)
        try:
            with pdfplumber.open(filepath) as pdf:
                print(f"{filename}: {len(pdf.pages)} pages")
        except Exception as e:
            print(f"Error opening {filename}: {e}")
