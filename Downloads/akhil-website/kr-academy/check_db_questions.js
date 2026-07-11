const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", "kr-academy", ".env") });
const { Question } = require("./models");

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    const count = await Question.countDocuments();
    print(`Total questions in DB: ${count}`);
    if (count > 0) {
      const one = await Question.findOne();
      console.log("Example question from DB:", one);
    }
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });

function print(msg) {
  console.log(msg);
}
