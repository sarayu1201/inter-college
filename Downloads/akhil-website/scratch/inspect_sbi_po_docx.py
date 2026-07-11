import docx
import os

filePath = r"C:\Users\LENOVO\Downloads\akhil-website\kr-academy\unprocessed_inputs\bulk-queue\sbi-po-prelims-2019.docx"
if not os.path.exists(filePath):
    print("DOCX file not found!")
    exit(0)

doc = docx.Document(filePath)
print(f"Total paragraphs: {len(doc.paragraphs)}")
print(f"Total tables: {len(doc.tables)}")

print("=== First 30 paragraphs ===")
for i, p in enumerate(doc.paragraphs[:30]):
    text = p.text.strip()
    if text:
        print(f"P{i+1}: {text}")
