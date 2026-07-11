const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  email: String,
  role: String,
  sessionToken: String,
  sessionExpiresAt: Date
});

const User = mongoose.model("User", userSchema);

async function main() {
  const uri = "mongodb+srv://allampallivinaya_db_user:sarayu%40akhil2509@cluster0.l1t116x.mongodb.net/kr_academy?appName=Cluster0";
  await mongoose.connect(uri);
  try {
    const token = "af677a51b47beedc6054537f9eef4623e0983052746ac9c0a215ac027f5d4c8a";
    console.log("Querying with token:", token);
    const user = await User.findOne({
      sessionToken: token,
      sessionExpiresAt: { $gt: new Date() }
    });
    console.log("Mongoose lookup result:", user ? { _id: user._id, email: user.email, role: user.role } : "null");
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

main();
