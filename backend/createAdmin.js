
const readline = require("readline");
require("dotenv").config();

const connectDB = require("./config/db");
const User = require("./models/user");
const bcrypt = require("bcryptjs");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const ask = (question) => {
    return new Promise((resolve) => {
        rl.question(question, resolve);
    });
};

const createAdmin = async () => {
    try {
        await connectDB();

        console.log("\n===== SMART LMS ADMIN SETUP =====\n");

        const name = (await ask("Enter Admin name: ")).trim();
        const email = (await ask("Enter Admin email: "))
            .trim()
            .toLowerCase();
        const password = await ask("Enter Admin password: ");

        if (!name || !email || !password) {
            console.log("\nPlease fill in all fields.");
            return;
        }

        if (password.length < 6) {
            console.log("\nPassword must contain at least 6 characters.");
            return;
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            console.log("\nAn account with this email already exists.");
            console.log("No account was changed.");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const admin = await User.create({
            name,
            email,
            password: hashedPassword,
            role: "admin"
        });

        console.log("\nAdmin account created successfully!");
        console.log("Name:", admin.name);
        console.log("Email:", admin.email);
        console.log("Role:", admin.role);

    } catch (error) {
        console.error("\nAdmin creation failed:", error.message);
    } finally {
        rl.close();
        process.exit();
    }
};

createAdmin();
