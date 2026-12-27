import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";

dotenv.config();

const resetAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const admin = await Admin.findOne({
      name: process.env.ADMIN_NAME,
    });

    if (!admin) {
      throw new Error("Existing admin not found.");
    }

    const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!password || password.length < 12) {
      throw new Error("Password must be at least 12 characters.");
    }

    admin.email = email;
    admin.password = await bcrypt.hash(password, 12);

    await admin.save();

    console.log("Admin email and password updated successfully!");
  } catch (error) {
    console.error("Reset failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

resetAdmin();