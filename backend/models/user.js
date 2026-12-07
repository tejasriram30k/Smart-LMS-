
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        // User's full name
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true
        },

        // User's email address
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true
        },

        // User's password (hashed in authController.js)
        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: 6
        },

        // User role
        role: {
            type: String,
            enum: ["student", "teacher", "admin"],
            default: "student"
        }
    },
    {
        timestamps: true
    }
);

// Create User model
const User = mongoose.model("User", userSchema);

// Export User model
module.exports = User;
