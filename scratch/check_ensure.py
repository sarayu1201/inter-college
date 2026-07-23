with open("frontend/src/pages/MockTestScreen.jsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

for idx, line in enumerate(lines):
    if "ensureMathDelimiters" in line or "renderLaTeX" in line:
        print(f"Line {idx+1}: {line.strip()}")
