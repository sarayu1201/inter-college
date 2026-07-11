import pdfplumber
import os

pdf_path = r"unprocessed_inputs\ssc-pdf-backup\SSC-CGL-Tier-2-2nd-March-2023 (1).pdf"

with pdfplumber.open(pdf_path) as pdf:
    page = pdf.pages[49] # page index 49 is Page 50
    print("--- ALL WORDS ON PAGE 50 of March 2023 PDF ---")
    words = page.extract_words()
    # Sort words by top then left
    words.sort(key=lambda w: (w["top"], w["x0"]))
    for w in words[:150]:
        print(f"Word: {w['text']:<15} Top: {w['top']:<8.2f} Left: {w['x0']:<8.2f}")
