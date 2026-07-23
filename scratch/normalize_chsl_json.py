import os
import json

directory = r"c:\Users\LENOVO\Downloads\hi-hello-main\hi-hello-main\QuestionBank\json\ssc_chsl_tier1_papers"

for i in range(1, 11):
    file_name = f"ssc_chsl_tier1_paper{i}.json"
    file_path = os.path.join(directory, file_name)
    
    if not os.path.exists(file_path):
        print(f"File not found: {file_path}")
        continue
        
    print(f"Normalizing {file_name}...")
    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read().strip()
        
    # Sequentially decode multiple JSON documents/arrays
    questions_list = []
    decoder = json.JSONDecoder()
    pos = 0
    while pos < len(content):
        while pos < len(content) and content[pos].isspace():
            pos += 1
        if pos >= len(content):
            break
        try:
            doc, next_pos = decoder.raw_decode(content, pos)
            if isinstance(doc, list):
                questions_list.extend(doc)
            elif isinstance(doc, dict):
                questions_list.append(doc)
            pos = next_pos
        except json.JSONDecodeError as e:
            print(f"Error decoding {file_name} at pos {pos}: {e}")
            break
            
    # Write back as a single clean, formatted JSON array
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(questions_list, f, indent=2, ensure_ascii=False)
    print(f"Successfully normalized {file_name} to a single clean JSON array of {len(questions_list)} questions.")
