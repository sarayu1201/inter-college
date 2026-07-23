import dns.resolver
from pymongo import MongoClient

resolver = dns.resolver.Resolver(configure=False)
resolver.nameservers = ['8.8.8.8', '1.1.1.1']

mongo_uri = "mongodb+srv://allampallivinaya_db_user:sarayu%40akhil2509@cluster0.l1t116x.mongodb.net/kr_academy?appName=Cluster0"
client = MongoClient(mongo_uri)
db = client["kr_academy"]
questions_col = db["questions"]

# Exact backend filter
filter_query = {
    "is_mock_eligible": True,
    "status": {"$ne": "needs_review"},
    "source_file": {"$ne": None, "$exists": True},
    "exam_type": "SSC",
    "$or": [
        {"sub_type": "SSC CGL Mains - Test 1"},
        {"paper_name": "SSC CGL Mains - Test 1"}
    ]
}

print("Running exact backend query for SSC CGL Mains - Test 1...")
questions = list(questions_col.find(filter_query))
print(f"Number of matched questions: {len(questions)}")

if len(questions) == 0:
    print("\nNo questions matched! Let's check a sample document in the collection:")
    sample = questions_col.find_one({"sub_type": "SSC CGL Mains - Test 1"})
    if sample:
        for k, v in sample.items():
            print(f"- {k}: {v} (Type: {type(v)})")
    else:
        print("No document found with sub_type = 'SSC CGL Mains - Test 1'")
