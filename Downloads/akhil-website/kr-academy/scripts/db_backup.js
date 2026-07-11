require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const MONGO_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/kr_academy";
const BACKUP_DIR = path.join(__dirname, "../backups");

// Ensure backup directory exists
if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

const runBackup = async () => {
  console.log(`[BACKUP] Starting automated database backup at ${new Date().toISOString()}`);
  
  try {
    await mongoose.connect(MONGO_URI);
    console.log("[BACKUP] Connected to database successfully.");

    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    const backupData = {
      timestamp: new Date().toISOString(),
      database: db.databaseName,
      collections: {}
    };

    for (const collInfo of collections) {
      const collName = collInfo.name;
      // Skip system collections
      if (collName.startsWith("system.")) continue;
      
      console.log(`[BACKUP] Exporting collection: ${collName}...`);
      const docs = await db.collection(collName).find({}).toArray();
      backupData.collections[collName] = docs;
    }

    const filename = `db_backup_${new Date().toISOString().slice(0, 10)}.json`;
    const backupPath = path.join(BACKUP_DIR, filename);
    fs.writeFileSync(backupPath, JSON.stringify(backupData, null, 2), "utf8");
    console.log(`[BACKUP] Database backup completed: ${backupPath}`);

    // Clean up old backups (older than 7 days)
    const files = fs.readdirSync(BACKUP_DIR);
    const now = Date.now();
    const maxAgeMs = 7 * 24 * 60 * 60 * 1000; // 7 days

    files.forEach(file => {
      if (file.startsWith("db_backup_") && file.endsWith(".json")) {
        const filePath = path.join(BACKUP_DIR, file);
        const stats = fs.statSync(filePath);
        const ageMs = now - stats.mtimeMs;
        if (ageMs > maxAgeMs) {
          console.log(`[BACKUP] Pruning old backup file: ${file}`);
          fs.unlinkSync(filePath);
        }
      }
    });

  } catch (err) {
    console.error("[BACKUP] Error running database backup:", err);
  } finally {
    await mongoose.disconnect();
    console.log("[BACKUP] Disconnected from database.");
    process.exit(0);
  }
};

runBackup();
