import os
import shutil

src_dir = r"c:\Users\LENOVO\Downloads\hi-hello-main\hi-hello-main\QuestionBank\images"
dest_dir = r"c:\Users\LENOVO\Downloads\hi-hello-main\hi-hello-main\backend\uploads\images"

if not os.path.exists(src_dir):
    print(f"Source directory not found: {src_dir}")
    exit(1)

os.makedirs(dest_dir, exist_ok=True)

print(f"Copying images from {src_dir} to {dest_dir}...")
count = 0
for filename in os.listdir(src_dir):
    src_file = os.path.join(src_dir, filename)
    dest_file = os.path.join(dest_dir, filename)
    
    # Only copy files (not subdirectories)
    if os.path.isfile(src_file):
        shutil.copy2(src_file, dest_file)
        count += 1

print(f"Successfully copied {count} images to backend folder!")
