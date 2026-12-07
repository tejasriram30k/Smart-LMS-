
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const User = require("../models/user");
const Course = require("../models/Course");
const Lesson = require("../models/Lesson");
const Quiz = require("../models/Quiz");

// =====================================
// ADMIN-ONLY MIDDLEWARE
// =====================================

const adminOnly = (req, res, next) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Access denied. Admins only."
        });
    }

    next();
};

// =====================================
// ADMIN DASHBOARD STATISTICS
// =====================================

router.get("/stats", protect, adminOnly, async (req, res) => {
    try {
        const [
            totalStudents,
            totalTeachers,
            totalCourses,
            totalQuizzes
        ] = await Promise.all([
            User.countDocuments({ role: "student" }),
            User.countDocuments({ role: "teacher" }),
            Course.countDocuments(),
            Quiz.countDocuments()
        ]);

        res.status(200).json({
            totalStudents,
            totalTeachers,
            totalCourses,
            totalQuizzes
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch dashboard statistics"
        });
    }
});

// =====================================
// ADMIN USER MANAGEMENT
// =====================================

router.get("/users", protect, adminOnly, async (req, res) => {
    try {
        const { search, role } = req.query;

        const filter = {
            role: { $in: ["student", "teacher"] }
        };

        if (role && ["student", "teacher"].includes(role)) {
            filter.role = role;
        }

        if (search && search.trim()) {
            const safeSearch = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.$or = [
                { name: { $regex: safeSearch, $options: "i" } },
                { email: { $regex: safeSearch, $options: "i" } }
            ];
        }

        const users = await User.find(filter)
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Users fetched successfully",
            totalUsers: users.length,
            users
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch users"
        });
    }
});

// =====================================
// ADMIN COURSE MANAGEMENT
// =====================================

// GET All Courses
router.get("/courses", protect, adminOnly, async (req, res) => {
    try {
        const { search } = req.query;

        const filter = {};

        if (search && search.trim()) {
            const safeSearch = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.title = {
                $regex: safeSearch,
                $options: "i"
            };
        }

        const courses = await Course.find(filter)
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Courses fetched successfully",
            totalCourses: courses.length,
            courses
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch courses"
        });
    }
});

// DELETE Course
router.delete("/courses/:id", protect, adminOnly, async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        await Course.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Course deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to delete course"
        });
    }
});

// =====================================
// ADMIN LESSON MANAGEMENT
// =====================================

// GET All Lessons
router.get("/lessons", protect, adminOnly, async (req, res) => {
    try {
        const { search } = req.query;

        const filter = {};

        if (search && search.trim()) {
            const safeSearch = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            const matchingCourses = await Course.find({
                title: {
                    $regex: safeSearch,
                    $options: "i"
                }
            }).select("_id");

            const courseIds = matchingCourses.map(
                course => course._id
            );

            filter.$or = [
                { title: { $regex: safeSearch, $options: "i" } },
                { description: { $regex: safeSearch, $options: "i" } },
                { course: { $in: courseIds } }
            ];
        }

        const lessons = await Lesson.find(filter)
            .populate("course", "title")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Lessons fetched successfully",
            totalLessons: lessons.length,
            lessons
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch lessons"
        });
    }
});

// DELETE Lesson
router.delete("/lessons/:id", protect, adminOnly, async (req, res) => {
    try {
        const lesson = await Lesson.findById(req.params.id);

        if (!lesson) {
            return res.status(404).json({
                message: "Lesson not found"
            });
        }

        await Lesson.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Lesson deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to delete lesson"
        });
    }
});

// =====================================
// ADMIN QUIZ MANAGEMENT
// =====================================

// GET All Quizzes
router.get("/quizzes", protect, adminOnly, async (req, res) => {
    try {
        const { search } = req.query;

        const filter = {};

        if (search && search.trim()) {
            const safeSearch = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            const matchingCourses = await Course.find({
                title: {
                    $regex: safeSearch,
                    $options: "i"
                }
            }).select("_id");

            const courseIds = matchingCourses.map(
                course => course._id
            );

            filter.$or = [
                { title: { $regex: safeSearch, $options: "i" } },
                { description: { $regex: safeSearch, $options: "i" } },
                { course: { $in: courseIds } }
            ];
        }

        const quizzes = await Quiz.find(filter)
            .populate("course", "title")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Quizzes fetched successfully",
            totalQuizzes: quizzes.length,
            quizzes
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch quizzes"
        });
    }
});

// GET Individual Quiz Details
router.get("/quizzes/:id", protect, adminOnly, async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id)
            .populate("course", "title");

        if (!quiz) {
            return res.status(404).json({
                message: "Quiz not found"
            });
        }

        res.status(200).json({
            message: "Quiz fetched successfully",
            quiz
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch quiz"
        });
    }
});

// DELETE Quiz
router.delete("/quizzes/:id", protect, adminOnly, async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({
                message: "Quiz not found"
            });
        }

        await Quiz.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Quiz deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to delete quiz"
        });
    }
});

module.exports = router;
