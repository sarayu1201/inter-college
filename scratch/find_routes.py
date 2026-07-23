with open("backend/server.js", "r", encoding="utf-8") as f:
    lines = f.readlines()

for idx, line in enumerate(lines):
    if "questions" in line or "exam" in line:
        if "app." in line or "router." in line or "get(" in line:
            print(f"Line {idx+1}: {line.strip()}")
