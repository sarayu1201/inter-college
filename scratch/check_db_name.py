with open("backend/server.js", "r", encoding="utf-8") as f:
    lines = f.readlines()

for idx, line in enumerate(lines):
    if "mongodb" in line.lower() or "mongoose.connect" in line:
        print(f"Line {idx+1}: {line.strip()}")
