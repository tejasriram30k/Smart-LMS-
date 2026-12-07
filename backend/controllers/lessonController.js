
const Lesson = require("../models/Lesson");
const Course = require("../models/Course");

// Add a new lesson
const createLesson = async (req, res) => {
    try {
        const {
            courseId,
            title,
            description,
            videoUrl,
            duration,
            order
        } = req.body;

        if (!courseId || !title || !description || !duration) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        const lesson = await Lesson.create({
            course: courseId,
            title,
            description,
            videoUrl,
            duration,
            order
        });

        res.status(201).json({
            message: "Lesson created successfully!",
            lesson
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get lessons for a particular course
const getLessonsByCourse = async (req, res) => {
    try {
        const lessons = await Lesson.find({
            course: req.params.courseId
        }).sort({ order: 1 });

        res.status(200).json({
            count: lessons.length,
            lessons
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createLesson,
    getLessonsByCourse
};
