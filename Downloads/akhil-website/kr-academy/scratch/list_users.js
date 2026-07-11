const { MongoClient } = require("mongodb");

async function main() {
  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/kr_academy";
  console.log("Connecting to:", uri);
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db();
    const users = await db.collection("users").find({}).toArray();
    console.log("Found users:");
    users.forEach(u => {
      console.log(`- ID: ${u._id}, Email: ${u.email}, Role: ${u.role}, Token: ${u.sessionToken}, Expires: ${u.sessionExpiresAt}`);
    });
  } catch (err) {
    console.error(err);
  } finally {
    await client.close();
  }
}

main();
