import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

with open("src/pages/Courses.jsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

print("--- Course fetch or declaration in Courses.jsx ---")
for idx, line in enumerate(lines):
    if "fetch(" in line or "const courses" in line or "const COURSES" in line:
        safe_line = line.strip().encode('ascii', errors='replace').decode('ascii')
        print(f"Line {idx+1}: {safe_line}")
