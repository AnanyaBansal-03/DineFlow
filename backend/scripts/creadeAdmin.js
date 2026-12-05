// Creates the first Admin (or turns an existing account into an Admin).
//
// Usage, from the backend folder:
//   ADMIN_NAME="Ananya Bansal" ADMIN_EMAIL=you@example.com ADMIN_PHONE=9876543210 \
//   ADMIN_PASSWORD='Str0ng@Pass' node scripts/createAdmin.js
//
// You can also put these values in backend/.env instead.
// If the email already exists, that account becomes an active Admin and its
// password is left unchanged.
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/userModel");

const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE, ADMIN_PASSWORD } = process.env;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/dineflow";

(async () => {
  if (!ADMIN_EMAIL) {
    console.error("Please set ADMIN_EMAIL (and ADMIN_NAME, ADMIN_PHONE, ADMIN_PASSWORD for a new account).");
    process.exit(1);
  }

  await mongoose.connect(MONGODB_URI);

  const email = ADMIN_EMAIL.trim().toLowerCase();
  let user = await User.findOne({ email });

  if (user) {
    user.role = "Admin";
    user.status = "Active";
    await user.save();
    console.log(`Existing account ${email} is now an Admin.`);
  } else {
    if (!ADMIN_NAME || !ADMIN_PHONE || !ADMIN_PASSWORD) {
      console.error("A new Admin needs ADMIN_NAME, ADMIN_PHONE and ADMIN_PASSWORD.");
      await mongoose.disconnect();
      process.exit(1);
    }
    user = new User({
      name: ADMIN_NAME,
      email,
      phone: ADMIN_PHONE,
      password: ADMIN_PASSWORD,
      role: "Admin",
      status: "Active",
    });
    await user.save();
    console.log(`Admin ${email} created.`);
  }

  await mongoose.disconnect();
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
