import os

files = ["frontend/src/pages/MockTestScreen.jsx", "frontend/src/pages/MockTests.jsx", "frontend/src/components/ResultCard.jsx", "backend/server.js"]

for path in files:
    if os.path.exists(path):
        print(f"\n--- Searching in {path} ---")
        with open(path, "r", encoding="utf-8") as f:
            for idx, line in enumerate(f):
                if "General Intelligence" in line or "Reasoning Ability" in line:
                    print(f"Line {idx+1}: {line.strip()}")
