
const Course = require("../models/Course");

// CREATE A NEW COURSE
const createCourse = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            instructor,
            duration
        } = req.body;

        if (!title || !description || !category || !instructor || !duration) {
            return res.status(400).json({
                message: "Please fill in all course details"
            });
        }

        const course = await Course.create({
            title,
            description,
            category,
            instructor,
            duration,
            createdBy: req.user._id || req.user.id
        });

        res.status(201).json({
            message: "Course created successfully",
            course
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// GET ALL COURSES
const getCourses = async (req, res) => {
    try {
        const courses = await Course.find().sort({
            createdAt: -1
        });

        res.status(200).json({
            count: courses.length,
            courses
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    createCourse,
    getCourses
};
