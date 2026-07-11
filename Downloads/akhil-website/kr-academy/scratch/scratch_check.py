import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from multi_exam_parser import MongoClient

MONGO_URI = "mongodb+srv://allampallivinaya_db_user:sarayu%40akhil2509@cluster0.l1t116x.mongodb.net/kr_academy?appName=Cluster0"

client = MongoClient(MONGO_URI)
db = client["kr_academy"]
coll = db["questions"]

print("Total questions:", coll.count_documents({}))
print("Sample questions with non-empty source_pdf_path:")
query = {"source_pdf_path": {"$ne": None, "$gt": ""}}
print("Count matching:", coll.count_documents(query))
for q in coll.find(query, {"source_pdf": 1, "source_pdf_path": 1, "page_number": 1}).limit(10):
    print(q)

client.close()
