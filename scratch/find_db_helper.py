with open("backend/server.js", "r", encoding="utf-8") as f:
    lines = f.readlines()

found = False
for idx, line in enumerate(lines):
    if "function getMockEligibleQuestions" in line or "const getMockEligibleQuestions" in line:
        print(f"Found definition at line {idx+1}: {line.strip()}")
        # print next 50 lines
        for j in range(idx, min(idx + 60, len(lines))):
            print(f"{j+1}: {lines[j].rstrip()}")
        found = True
        break

if not found:
    # search for general helper definition
    for idx, line in enumerate(lines):
        if "getMockEligibleQuestions" in line:
            print(f"Line {idx+1}: {line.strip()}")
