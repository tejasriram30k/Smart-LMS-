
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    completeLesson,
    getMyProgress
} = require("../controllers/progressController");

// Mark lesson as completed
router.post("/complete", protect, completeLesson);

// Get student's progress
router.get("/my-progress", protect, getMyProgress);

module.exports = router;
