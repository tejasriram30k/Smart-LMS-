
const express = require("express");

const router = express.Router();

const {
    createCourse,
    getCourses
} = require("../controllers/courseController");

const protect = require("../middleware/authMiddleware");

// Get all courses
router.get("/", getCourses);

// Create a new course (login required)
router.post("/", protect, createCourse);

module.exports = router;
