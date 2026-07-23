import os

paths = [".env", "backend/.env"]
for p in paths:
    if os.path.exists(p):
        print(f"--- {p} ---")
        with open(p, "r", encoding="utf-8") as f:
            for line in f:
                if "MONGODB_URI" in line:
                    print(line.strip())
