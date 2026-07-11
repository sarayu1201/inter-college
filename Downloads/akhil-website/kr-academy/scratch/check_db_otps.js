const mongoose = require("mongoose");
require("dotenv").config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  console.log("Connected to MongoDB");
  
  // Define a simple schema to read user data
  const UserSchema = new mongoose.Schema({
    email: String,
    otp: String,
    loginOtp: String,
    verified: Boolean
  }, { strict: false });
  
  const User = mongoose.model("User", UserSchema);
  
  const users = await User.find({}).sort({ _id: -1 }).limit(10);
  console.log("Latest 10 users in MongoDB:");
  users.forEach(u => {
    console.log(`Email: ${u.email}, verified: ${u.verified}, signupOtp: ${u.otp}, loginOtp: ${u.loginOtp}`);
  });
  
  process.exit(0);
}).catch(err => {
  console.error("MongoDB error:", err);
  process.exit(1);
});
