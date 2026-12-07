
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const User = require("../models/user");
const Course = require("../models/Course");
const Lesson = require("../models/Lesson");
const Quiz = require("../models/Quiz");
const Enrollment = require("../models/Enrollment");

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
        console.error("Dashboard statistics error:", error);

        res.status(500).json({
            message: "Unable to fetch dashboard statistics"
        });
    }
});

// =====================================
// ADMIN USER MANAGEMENT
// =====================================

// GET ALL STUDENTS AND TEACHERS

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
        console.error("Fetch users error:", error);

        res.status(500).json({
            message: "Unable to fetch users"
        });
    }
});

// =====================================
// ADMIN COURSE MANAGEMENT
// =====================================

// GET ALL COURSES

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
        console.error("Fetch courses error:", error);

        res.status(500).json({
            message: "Unable to fetch courses"
        });
    }
});

// DELETE COURSE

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
        console.error("Delete course error:", error);

        res.status(500).json({
            message: "Unable to delete course"
        });
    }
});

// =====================================
// ADMIN LESSON MANAGEMENT
// =====================================

// GET ALL LESSONS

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
        console.error("Fetch lessons error:", error);

        res.status(500).json({
            message: "Unable to fetch lessons"
        });
    }
});

// DELETE LESSON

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
        console.error("Delete lesson error:", error);

        res.status(500).json({
            message: "Unable to delete lesson"
        });
    }
});

// =====================================
// ADMIN QUIZ MANAGEMENT
// =====================================

// GET ALL QUIZZES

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
        console.error("Fetch quizzes error:", error);

        res.status(500).json({
            message: "Unable to fetch quizzes"
        });
    }
});

// GET INDIVIDUAL QUIZ DETAILS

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
        console.error("Fetch quiz details error:", error);

        res.status(500).json({
            message: "Unable to fetch quiz details"
        });
    }
});

// DELETE QUIZ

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
        console.error("Delete quiz error:", error);

        res.status(500).json({
            message: "Unable to delete quiz"
        });
    }
});

// =====================================
// ADMIN ENROLLMENT MANAGEMENT
// =====================================

// GET ALL ENROLLMENTS

router.get("/enrollments", protect, adminOnly, async (req, res) => {
    try {
        const { search } = req.query;

        let enrollments = await Enrollment.find()
            .populate("student", "name email")
            .populate("course", "title")
            .sort({ createdAt: -1 });

        // Search by student name, email, or course title

        if (search && search.trim()) {
            const searchText = search.trim().toLowerCase();

            enrollments = enrollments.filter(enrollment => {
                const studentName =
                    enrollment.student?.name?.toLowerCase() || "";

                const studentEmail =
                    enrollment.student?.email?.toLowerCase() || "";

                const courseTitle =
                    enrollment.course?.title?.toLowerCase() || "";

                return (
                    studentName.includes(searchText) ||
                    studentEmail.includes(searchText) ||
                    courseTitle.includes(searchText)
                );
            });
        }

        res.status(200).json({
            message: "Enrollments fetched successfully",
            totalEnrollments: enrollments.length,
            enrollments
        });

    } catch (error) {
        console.error("Fetch enrollments error:", error);

        res.status(500).json({
            message: "Unable to fetch enrollments"
        });
    }
});

// DELETE ENROLLMENT

router.delete("/enrollments/:id", protect, adminOnly, async (req, res) => {
    try {
        const enrollment = await Enrollment.findById(req.params.id);

        if (!enrollment) {
            return res.status(404).json({
                message: "Enrollment not found"
            });
        }

        await Enrollment.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Enrollment deleted successfully"
        });

    } catch (error) {
        console.error("Delete enrollment error:", error);

        res.status(500).json({
            message: "Unable to delete enrollment"
        });
    }
});

// =====================================
// ADMIN REPORTS & ANALYTICS
// =====================================

router.get("/reports", protect, adminOnly, async (req, res) => {
    try {
        // Get overall statistics

        const [
            totalStudents,
            totalTeachers,
            totalCourses,
            totalLessons,
            totalQuizzes,
            totalEnrollments
        ] = await Promise.all([
            User.countDocuments({ role: "student" }),
            User.countDocuments({ role: "teacher" }),
            Course.countDocuments(),
            Lesson.countDocuments(),
            Quiz.countDocuments(),
            Enrollment.countDocuments()
        ]);

        // Get enrollment count for each course

        const courseEnrollmentStats = await Enrollment.aggregate([
            {
                $group: {
                    _id: "$course",
                    enrollmentCount: {
                        $sum: 1
                    }
                }
            },
            {
                $lookup: {
                    from: "courses",
                    localField: "_id",
                    foreignField: "_id",
                    as: "courseDetails"
                }
            },
            {
                $unwind: {
                    path: "$courseDetails",
                    preserveNullAndEmptyArrays: false
                }
            },
            {
                $project: {
                    _id: 0,
                    courseId: "$_id",
                    courseTitle: "$courseDetails.title",
                    enrollmentCount: 1
                }
            },
            {
                $sort: {
                    enrollmentCount: -1
                }
            }
        ]);

        res.status(200).json({
            message: "Reports fetched successfully",

            overview: {
                totalStudents,
                totalTeachers,
                totalCourses,
                totalLessons,
                totalQuizzes,
                totalEnrollments
            },

            courseEnrollmentStats
        });

    } catch (error) {
        console.error("Reports analytics error:", error);

        res.status(500).json({
            message: "Unable to fetch reports and analytics"
        });
    }
});

// =====================================
// EXPORT ROUTER
// =====================================

module.exports = router;
