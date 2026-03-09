const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const Schema = mongoose.Schema;

const UserSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        // NEW ADDITION: The Role Enum
        role: {
            type: String,
            // The enum restricts the allowed values exclusively to this specific array
            enum: ["USER", "MODERATOR", "ADMIN"],
            // We default new registrations to the safest, lowest tier
            default: "USER",
        },
        passwordHash: {
            type: String,
            required: true,
        },
    },
    { timestamps: true },
);

const User = mongoose.model("User", UserSchema);

class UserOps {

    async getAllUsers() {
        // Sort alphabetically by created date and retrieve plain JSON objects
        return await User.find({}).sort({ createdAt: 1 }).lean();
    }

    async createUser(name, email, password) {
        console.log("Creating user with name:", name);
        console.log("Creating user with email:", email);
        console.log("Creating user with password:", password);
        // 1. Uniqueness Check
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            throw new Error("Email_In_Use");
        }

        // 2. Hash the raw password
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // 3. Insert Record
        const user = new User({ name, email, passwordHash });
        await user.save();
        return user;
    }

    async getUserByEmail(email) {
        return await User.findOne({ email });
    }

    async getUserById(id) {
        return await User.findById(id);
    }

    async updateUserById(id, updates) {
        // Utilize the `{ new: true }` parameter to return the newly updated document
        const updatedUser = await User.findByIdAndUpdate(id, updates, {
            new: true,
        });

        if (!updatedUser) {
            return { success: false, errorMessage: "User not found." };
        }

        return { success: true, user: updatedUser };
    }

    async deleteUserById(id) {
        const deletedUser = await User.findByIdAndDelete(id);
        return deletedUser !== null;
    }

}

module.exports = new UserOps();