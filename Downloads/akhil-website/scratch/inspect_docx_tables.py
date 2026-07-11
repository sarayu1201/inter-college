import docx
import os

filePath = r"C:\Users\LENOVO\Downloads\akhil-website\kr-academy\unprocessed_inputs\bulk-queue\sbi-po-prelims-2019.docx"
if not os.path.exists(filePath):
    print("DOCX file not found!")
    exit(0)

doc = docx.Document(filePath)
print(f"Total tables: {len(doc.tables)}")

for t_idx, table in enumerate(doc.tables[:5]):
    print(f"\n--- Table {t_idx+1} ---")
    print(f"Rows: {len(table.rows)}, Cols: {len(table.columns)}")
    for r_idx, row in enumerate(table.rows[:4]):
        cells_text = [cell.text.strip().replace("\n", " ") for cell in row.cells]
        print(f"  Row {r_idx+1} cells: {cells_text[:5]}")
