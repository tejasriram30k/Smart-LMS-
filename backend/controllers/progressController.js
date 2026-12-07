
const Progress = require("../models/Progress");
const Lesson = require("../models/Lesson");

// Mark a lesson as completed
const completeLesson = async (req, res) => {
    try {
        const { lessonId } = req.body;

        if (!lessonId) {
            return res.status(400).json({
                message: "Lesson ID is required"
            });
        }

        const lesson = await Lesson.findById(lessonId);

        if (!lesson) {
            return res.status(404).json({
                message: "Lesson not found"
            });
        }

        const progress = await Progress.findOneAndUpdate(
            {
                student: req.user.id,
                lesson: lessonId
            },
            {
                $set: {
                    course: lesson.course,
                    completed: true,
                    completedAt: new Date()
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        res.status(200).json({
            message: "Lesson marked as completed!",
            progress
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get student's progress
const getMyProgress = async (req, res) => {
    try {
        const progress = await Progress.find({
            student: req.user.id,
            completed: true
        }).populate("lesson course");

        res.status(200).json({
            count: progress.length,
            progress
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    completeLesson,
    getMyProgress
};
