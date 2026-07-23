with open("backend/server.js", "r", encoding="utf-8") as f:
    lines = f.readlines()

for idx, line in enumerate(lines):
    if "function getSectionName" in line or "const getSectionName" in line:
        print(f"Found definition at line {idx+1}: {line.strip()}")
        for j in range(idx, min(idx + 50, len(lines))):
            print(f"{j+1}: {lines[j].rstrip()}")
        break
