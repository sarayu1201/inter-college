with open("src/App.jsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

print("--- OTP simulation references in App.jsx ---")
for idx, line in enumerate(lines):
    if "simulation" in line.lower() or "signupOtp" in line:
        print(f"Line {idx+1}: {line.strip()}")
