import pdfplumber
import os

pdf_path = r"unprocessed_inputs\ssc-pdf-backup\SSC-CGL-Tier-2-2nd-March-2023 (1).pdf"

with pdfplumber.open(pdf_path) as pdf:
    page = pdf.pages[0]
    print("--- CHARACTERS BETWEEN Y=230 and Y=380 ---")
    for c in page.chars:
        if 230 <= c["top"] <= 380:
            print(f"Char: {repr(c['text']):<10} Font: {c.get('fontname'):<20} Size: {c.get('size'):<8.2f} Top: {c['top']:<8.2f} Left: {c['x0']:<8.2f}")
