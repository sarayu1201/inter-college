import docx
import os
from docx.document import Document
from docx.oxml.table import CT_Tbl
from docx.oxml.text.paragraph import CT_P
from docx.table import Table
from docx.text.paragraph import Paragraph

filePath = r"C:\Users\LENOVO\Downloads\akhil-website\kr-academy\unprocessed_inputs\bulk-queue\sbi-po-prelims-2019.docx"
if not os.path.exists(filePath):
    print("DOCX file not found!")
    exit(0)

doc = docx.Document(filePath)

def iter_block_items(parent):
    if isinstance(parent, Document):
        parent_elm = parent.element.body
    elif hasattr(parent, '_element'):
        parent_elm = parent._element
    else:
        return
        
    for child in parent_elm.iterchildren():
        if isinstance(child, CT_P):
            yield Paragraph(child, parent)
        elif isinstance(child, CT_Tbl):
            yield Table(child, parent)

print("=== Traversing in Order ===")
block_idx = 0
for item in iter_block_items(doc):
    block_idx += 1
    if isinstance(item, Paragraph):
        text = item.text.strip()
        if text:
            print(f"[{block_idx}] PARAGRAPH: {text[:100]}...")
    elif isinstance(item, Table):
        print(f"[{block_idx}] TABLE (rows={len(item.rows)}, cols={len(item.columns)})")
        # Let's print the first row/cell text
        if item.rows:
            first_cell = item.rows[0].cells[0]
            print(f"  First cell text: {first_cell.text.strip()[:100]}...")
