with open("server.js", "r", encoding="utf-8") as f:
    lines = f.readlines()

print("--- verifyAdmin and verifySuperadmin ---")
for idx, line in enumerate(lines):
    if "verifyAdmin" in line or "verifySuperadmin" in line:
        print(f"Line {idx+1}: {line.strip()}")
