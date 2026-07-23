import os

replacements = {
    "KR Academy": "KR Institute of Learning",
    "KR ACADEMY": "KR INSTITUTE OF LEARNING",
    "kr-academy": "kr-institute-of-learning"
}

files_to_update = [
    r"backend/server.js",
    r"frontend/src/App.jsx",
    r"frontend/src/components/Footer.jsx",
    r"frontend/src/pages/AdminDashboard.jsx",
    r"frontend/src/pages/Contact.jsx",
    r"frontend/src/pages/Courses.jsx",
    r"frontend/src/pages/MockTests.jsx",
    r"frontend/src/pages/Results.jsx"
]

base_dir = r"C:\Users\veera\Downloads\hi-hello-main\hi-hello-main"

for rel_path in files_to_update:
    abs_path = os.path.join(base_dir, rel_path)
    if os.path.exists(abs_path):
        print(f"Processing: {rel_path}")
        with open(abs_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        original_content = content
        for search, replace in replacements.items():
            content = content.replace(search, replace)
        
        if content != original_content:
            with open(abs_path, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"  Successfully updated {rel_path}")
        else:
            print(f"  No changes needed for {rel_path}")
    else:
        print(f"  File not found: {rel_path}")

print("Branding replacement complete!")
