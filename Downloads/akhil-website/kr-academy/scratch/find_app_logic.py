import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

with open("src/App.jsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

print("--- User details or course references in App.jsx ---")
for idx, line in enumerate(lines):
    if any(k in line.lower() for k in ["user", "course", "lock", "pass", "phone"]):
        safe_line = line.strip().encode('ascii', errors='replace').decode('ascii')
        print(f"Line {idx+1}: {safe_line}")
