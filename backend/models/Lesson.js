
const mongoose = require("mongoose");

const lessonSchema = new mongoose.Schema(
    {
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true
        },
        title: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            required: true
        },
        videoUrl: {
            type: String,
            default: ""
        },
        duration: {
            type: String,
            required: true
        },
        order: {
            type: Number,
            default: 1
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Lesson", lessonSchema);
