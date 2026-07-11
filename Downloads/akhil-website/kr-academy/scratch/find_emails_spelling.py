import os

print("--- Searching for email spellings in workspace ---")
for root, dirs, files in os.walk("."):
    if "node_modules" in root or ".git" in root or "dist" in root or ".gemini" in root:
        continue
    for file in files:
        if file.endswith((".js", ".jsx", ".json", ".env")):
            filepath = os.path.join(root, file)
            try:
                with open(filepath, "r", encoding="utf-8") as f:
                    content = f.read()
                if "kracademy" in content:
                    print(f"Found in {filepath}:")
                    for line in content.splitlines():
                        if "kracademy" in line:
                            print(f"  {line.strip()}")
            except:
                pass
