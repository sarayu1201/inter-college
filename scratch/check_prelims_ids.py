with open("scratch/import_all_cgl.py", "r", encoding="utf-8") as f:
    for line in f:
        if "unique_id = " in line or "unique_id =" in line:
            print(line.strip())
