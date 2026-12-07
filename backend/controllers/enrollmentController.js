
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");

// Enroll a student in a course
const enrollCourse = async (req, res) => {
    try {
        const { courseId } = req.body;

        if (!courseId) {
            return res.status(400).json({
                message: "Course ID is required"
            });
        }

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        const existingEnrollment = await Enrollment.findOne({
            student: req.user.id,
            course: courseId
        });

        if (existingEnrollment) {
            return res.status(400).json({
                message: "You are already enrolled"
            });
        }

        const enrollment = await Enrollment.create({
            student: req.user.id,
            course: courseId
        });

        res.status(201).json({
            message: "Enrolled successfully!",
            enrollment
        });

    } catch (error) {
        console.error("Enrollment Error:", error);
        res.status(500).json({
            message: error.message
        });
    }
};

// Get courses enrolled by the logged-in student
const getMyCourses = async (req, res) => {
    try {
        const enrollments = await Enrollment.find({
            student: req.user.id
        }).populate("course");

        const courses = enrollments
            .map((enrollment) => enrollment.course)
            .filter(Boolean);

        res.status(200).json({
            count: courses.length,
            courses
        });

    } catch (error) {
        console.error("Get My Courses Error:", error);
        res.status(500).json({
            message: error.message
        });
    }
};

// Get total unique students enrolled in a teacher's courses
const getTeacherStudentCount = async (req, res) => {
    try {
        if (req.user.role !== "teacher") {
            return res.status(403).json({
                message: "Access denied. Teachers only."
            });
        }

        const courses = await Course.find({
            createdBy: req.user.id
        }).select("_id");

        const courseIds = courses.map(course => course._id);

        const students = await Enrollment.distinct("student", {
            course: { $in: courseIds }
        });

        res.status(200).json({
            totalStudents: students.length
        });

    } catch (error) {
        console.error("Teacher Student Count Error:", error);
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    enrollCourse,
    getMyCourses,
    getTeacherStudentCount
};
