import os
from run_production_verification import get_all_pdfs

pdfs = get_all_pdfs()
print(f"Total Unique PDFs: {len(pdfs)}")
for i, p in enumerate(pdfs):
    print(f"{i+1}: {p}")
