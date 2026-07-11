import pdfplumber
import os

pdf_path = r"unprocessed_inputs\ssc-pdf-backup\SSC-CGL-Tier-2-Quants-18th-November-2020.pdf"

if not os.path.exists(pdf_path):
    print("PDF not found!")
    exit(1)

with pdfplumber.open(pdf_path) as pdf:
    print(f"Total Pages: {len(pdf.pages)}")
    first_page = pdf.pages[0]
    print("\n--- FIRST 2000 CHARACTERS OF FIRST PAGE TEXT ---")
    print(first_page.extract_text()[:2000])

    print("\n--- CHARS COLOR CHECK ON FIRST PAGE ---")
    non_black_chars = []
    for c in first_page.chars[:1000]:
        color = c.get("non_stroking_color")
        if color:
            # Let's see color spaces and values
            if str(color) != "[0]" and str(color) != "[0, 0, 0]":
                non_black_chars.append((c["text"], color))
    print("Found non-black chars:", non_black_chars[:30])
