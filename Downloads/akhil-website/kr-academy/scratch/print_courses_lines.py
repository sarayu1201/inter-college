import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

with open("src/pages/Courses.jsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

print("--- Courses.jsx lines 2300 to 2400 ---")
for idx in range(2299, min(2400, len(lines))):
    safe_line = lines[idx].strip().encode('ascii', errors='replace').decode('ascii')
    print(f"{idx+1}: {safe_line}")
