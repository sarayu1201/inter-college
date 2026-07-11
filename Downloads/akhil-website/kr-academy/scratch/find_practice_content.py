import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

with open("src/pages/Courses.jsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

print("--- Actual Practice Content rendering in Courses.jsx ---")
for idx, line in enumerate(lines):
    if 'detailTab === "practice" &&' in line or 'detailTab === \'practice\' &&' in line or ('detailTab === "practice"' in line and '&&' in lines[idx+1]):
        print(f"Line {idx+1}: {line.strip()}")
        # print next 30 lines
        for j in range(1, 35):
            if idx + j < len(lines):
                safe_line = lines[idx+j].strip().encode('ascii', errors='replace').decode('ascii')
                print(f"  +{j}: {safe_line}")
        break
