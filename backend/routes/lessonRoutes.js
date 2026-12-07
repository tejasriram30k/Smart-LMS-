
const express = require("express");
const router = express.Router();

const {
    createLesson,
    getLessonsByCourse
} = require("../controllers/lessonController");

const protect = require("../middleware/authMiddleware");

// Create a lesson
router.post("/", protect, createLesson);

// Get lessons for a course
router.get("/course/:courseId", getLessonsByCourse);

module.exports = router;
