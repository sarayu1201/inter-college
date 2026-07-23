import dns.resolver
from pymongo import MongoClient

# Configure dnspython resolver
resolver = dns.resolver.Resolver(configure=False)
resolver.nameservers = ['8.8.8.8', '1.1.1.1']

mongo_uri = "mongodb+srv://allampallivinaya_db_user:sarayu%40akhil2509@cluster0.l1t116x.mongodb.net/kr_academy?appName=Cluster0"
client = MongoClient(mongo_uri)
db = client["kr_academy"]
questions_col = db["questions"]

print("1. Total questions with sub_type = 'SSC CGL Mains - Test 1':")
count = questions_col.count_documents({"sub_type": "SSC CGL Mains - Test 1"})
print(count)

if count > 0:
    sample = questions_col.find_one({"sub_type": "SSC CGL Mains - Test 1"})
    print("\nSample question from DB:")
    for k in ["unique_id", "exam_type", "sub_type", "is_mock_eligible", "status", "source_file", "category"]:
        print(f"- {k}: {sample.get(k)}")
