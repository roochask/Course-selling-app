import mongoose, { Schema } from "mongoose";

const UserSchema = new Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true, unique: true },
    role: {
        type: String,
        enum: ["admin", "user"],
        required: true,
        default: "user"
    },
    purchasedCourse: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
        default: []
    }]
})

const CourseSchema = new Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    imageLink: { type: String, required: true },
    price: { type: Number, required: true },
    creatorId: { type: mongoose.Schema.Types.ObjectId, required: true }
})

export const User = mongoose.model("User", UserSchema);
export const Course = mongoose.model("Course", CourseSchema);