require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const connectDB = require("../config/db");
const User = require("../models/usermodels");

const seedLibrarian = async () => {
    try {
        await connectDB();

        const existingLibrarian = await User.findOne({
            role: "librarian"
        });

        if (existingLibrarian) {
            console.log("Librarian already exists");
            return;
        }

        const name = process.env.LIBRARIAN_NAME?.trim();
        const email = process.env.LIBRARIAN_EMAIL?.trim().toLowerCase();
        const password = process.env.LIBRARIAN_PASSWORD;

        if (!name || !email || !password) {
            throw new Error("Librarian credentials are required");
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            throw new Error("Invalid librarian email");
        }

        if (
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            throw new Error("Invalid librarian password length");
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            throw new Error("Email already registered");
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const librarian = await User.create({
            name,
            email,
            password: hashedPassword,
            role: "librarian"
        });

        console.log("Librarian created successfully");
        console.log("Librarian ID:", librarian._id);
        console.log("Librarian Email:", librarian.email);

    } catch (error) {
        console.error("Librarian creation failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
        console.log("Database connection closed");
    }
};

seedLibrarian();