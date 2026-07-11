import sys
with open("src/pages/Courses.jsx", "r", encoding="utf-8") as f:
    for idx, line in enumerate(f):
        if "export default function Courses" in line:
            print(f"Line {idx+1}: {line.strip()}")
            break
