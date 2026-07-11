import pdfplumber
import os

pdf_path = r"unprocessed_inputs\ssc-pdf-backup\SSC-CGL-Tier-2-Quants-18th-November-2020.pdf"

with pdfplumber.open(pdf_path) as pdf:
    page = pdf.pages[0]
    print("--- ALL WORDS ON PAGE 1 ---")
    words = page.extract_words()
    # Sort words by top then left
    words.sort(key=lambda w: (w["top"], w["x0"]))
    for w in words:
        print(f"Word: {w['text']:<15} Top: {w['top']:<8.2f} Left: {w['x0']:<8.2f}")
