import dns.resolver
from pymongo import MongoClient

resolver = dns.resolver.Resolver(configure=False)
resolver.nameservers = ['8.8.8.8', '1.1.1.1']

mongo_uri = "mongodb+srv://allampallivinaya_db_user:sarayu%40akhil2509@cluster0.l1t116x.mongodb.net/kr_academy?appName=Cluster0"
client = MongoClient(mongo_uri)
db = client["kr_academy"]
questions_col = db["questions"]

print("Unique sub_types in questions collection:")
pipeline = [
    {"$group": {"_id": "$sub_type", "count": {"$sum": 1}}}
]
results = list(questions_col.aggregate(pipeline))
for r in results:
    print(f"- {r['_id']}: {r['count']}")
