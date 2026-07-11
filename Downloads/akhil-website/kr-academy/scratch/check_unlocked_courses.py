with open("server.js", "r", encoding="utf-8") as f:
    text = f.read()

print("unlockedCourses found in server.js:", "unlockedCourses" in text)
