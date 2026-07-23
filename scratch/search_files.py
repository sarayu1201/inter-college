import os

downloads = r"c:\Users\LENOVO\Downloads"
for root, dirs, files in os.walk(downloads):
    for f in files:
        if "chsl" in f.lower() and f.endswith(".json"):
            print(os.path.join(root, f))
