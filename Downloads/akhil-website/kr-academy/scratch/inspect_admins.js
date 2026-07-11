const { MongoClient } = require("mongodb");

async function main() {
  const uri = "mongodb+srv://allampallivinaya_db_user:sarayu%40akhil2509@cluster0.l1t116x.mongodb.net/kr_academy?appName=Cluster0";
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db();
    const admin = await db.collection("users").findOne({ email: "admin@kr-academy.in" });
    console.log("admin@kr-academy.in document:", JSON.stringify(admin, null, 2));
    
    const adminBrand = await db.collection("users").findOne({ email: "admin@kr-institute-of-learning.in" });
    console.log("admin@kr-institute-of-learning.in document:", JSON.stringify(adminBrand, null, 2));
  } catch (err) {
    console.error(err);
  } finally {
    await client.close();
  }
}

main();
