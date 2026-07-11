import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

with open("src/pages/Courses.jsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

print("--- Lock/Unlock references in Courses.jsx ---")
for idx, line in enumerate(lines):
    if any(k in line.lower() for k in ["lock", "unlock", "purchas", "buy"]):
        # print only ASCII representation or handle safety
        safe_line = line.strip().encode('ascii', errors='replace').decode('ascii')
        print(f"Line {idx+1}: {safe_line}")
