import dns.resolver
from pymongo import MongoClient

resolver = dns.resolver.Resolver(configure=False)
resolver.nameservers = ['8.8.8.8', '1.1.1.1']

mongo_uri = "mongodb+srv://allampallivinaya_db_user:sarayu%40akhil2509@cluster0.l1t116x.mongodb.net/kr_academy?appName=Cluster0"
client = MongoClient(mongo_uri)
db = client["kr_academy"]

print("1. Sample CGL Prelims question 'exam_type' in DB:")
prelims_q = db["questions"].find_one({"sub_type": "SSC CGL Prelims - Test 9"})
if prelims_q:
    print(f"- sub_type: {prelims_q.get('sub_type')}")
    print(f"- exam_type: {prelims_q.get('exam_type')}")
    print(f"- category: {prelims_q.get('category')}")
else:
    print("No CGL Prelims question found.")

print("\n2. SSC CGL Course document in DB:")
course_doc = db["courses"].find_one({"title": "SSC CGL"})
if course_doc:
    print(f"- title: {course_doc.get('title')}")
    print(f"- category: {course_doc.get('category')}")
else:
    print("No SSC CGL Course document found.")
