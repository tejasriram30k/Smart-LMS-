
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    enrollCourse,
    getMyCourses,
    getTeacherStudentCount
} = require("../controllers/enrollmentController");

router.post("/enroll", protect, enrollCourse);

router.get("/my-courses", protect, getMyCourses);

router.get("/teacher/student-count", protect, getTeacherStudentCount);

module.exports = router;
