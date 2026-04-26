import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        trim: true,
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        minlength: [6, "Password must be at least 6 characters"],
    },
    role: {
        type: String,
        required: true,
        enum: ["user", "admin", "guest"],
        default: "user",
    },
    phoneNumber: {
        type: String,
        required: [true, "Phone number is required"],
        trim: true,
    },
}, { timestamps: true });

export default mongoose.model("User", userSchema);