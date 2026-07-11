import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

with open("src/data/exams.jsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

print("--- Exports in exams.jsx ---")
for idx, line in enumerate(lines):
    if "export const" in line or "const courses" in line:
        safe_line = line.strip().encode('ascii', errors='replace').decode('ascii')
        print(f"Line {idx+1}: {safe_line}")
