import dns.resolver
from pymongo import MongoClient

# Configure dnspython resolver
resolver = dns.resolver.Resolver(configure=False)
resolver.nameservers = ['8.8.8.8', '1.1.1.1']

mongo_uri = "mongodb+srv://allampallivinaya_db_user:sarayu%40akhil2509@cluster0.l1t116x.mongodb.net/kr_academy?appName=Cluster0"
client = MongoClient(mongo_uri)

print("Available databases in Cluster:")
dbs = client.list_database_names()
for db_name in dbs:
    print(f"\n--- Database: {db_name} ---")
    db = client[db_name]
    cols = db.list_collection_names()
    print(f"Collections: {cols}")
    if "questions" in cols:
        count = db["questions"].count_documents({})
        mains_count = db["questions"].count_documents({"sub_type": "SSC CGL Mains - Test 1"})
        cgl_count = db["questions"].count_documents({"course": "SSC CGL"})
        print(f"-> 'questions' collection has {count} total documents.")
        print(f"-> 'questions' has {mains_count} documents for 'SSC CGL Mains - Test 1'.")
        print(f"-> 'questions' has {cgl_count} documents with course 'SSC CGL'.")
