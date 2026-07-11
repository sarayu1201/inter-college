import pdfplumber
import os
import re

pdf_path = r"unprocessed_inputs\ssc-pdf-backup\SSC-CGL-Tier-2-2nd-March-2023 (1).pdf"

with pdfplumber.open(pdf_path) as pdf:
    page = pdf.pages[0]
    words = page.extract_words()
    # Sort words
    words.sort(key=lambda w: (w["top"], w["x0"]))

    # Filter words for Q.1 (Y coordinates 190 to 380)
    q1_words = [w for w in words if 190 <= w["top"] <= 380]

    print("--- Q1 Words ---")
    for w in q1_words:
        print(f"Text: {repr(w['text'])} Top: {w['top']:.2f}")

    # Run Candidate detection logic of OptionDetector
    candidates = []
    for idx, w in enumerate(q1_words):
        text = w["text"].strip()
        dot_m = re.match(r"^([A-Ea-e1-5i-vI-V])[.]$", text)
        if dot_m:
            candidates.append((idx, dot_m.group(1), w["top"]))
        right_m = re.match(r"^([A-Ea-e1-5i-vI-V])\)$", text)
        if right_m:
            candidates.append((idx, right_m.group(1), w["top"]))
        paren_m = re.match(r"^\(([a-eA-E1-5i-vI-V])\)$|^\[([a-eA-E1-5i-vI-V])\]$", text)
        if paren_m:
            candidates.append((idx, paren_m.group(1) or paren_m.group(2), w["top"]))

    print("\n--- Candidates found ---")
    print(candidates)
