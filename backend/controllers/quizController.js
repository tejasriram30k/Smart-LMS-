const Quiz = require("../models/Quiz");
const QuizAttempt = require("../models/QuizAttempt");
const Course = require("../models/Course");

// Create Quiz
const createQuiz = async (req, res) => {
    try {
        const { courseId, title, description, questions } = req.body;

        if (!courseId || !title?.trim() ||
            !description?.trim() || !Array.isArray(questions) ||
            questions.length === 0) {
            return res.status(400).json({
                message: "Please provide all quiz details"
            });
        }

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        for (const question of questions) {
            if (
                !question.questionText?.trim() ||
                !Array.isArray(question.options) ||
                question.options.length !== 4 ||
                question.options.some(option =>
                    typeof option !== "string" || !option.trim()
                ) ||
                !question.correctAnswer ||
                !question.options.includes(question.correctAnswer)
            ) {
                return res.status(400).json({
                    message: "Please provide valid questions and answers"
                });
            }
        }

        const quiz = await Quiz.create({
            course: courseId,
            title,
            description,
            questions
        });

        res.status(201).json({
            message: "Quiz created successfully!",
            quiz
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get Quizzes by Course
const getQuizzesByCourse = async (req, res) => {
    try {
        const quizzes = await Quiz.find({
            course: req.params.courseId
        }).select("-questions.correctAnswer");

        res.status(200).json({
            count: quizzes.length,
            quizzes
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get One Quiz
const getQuizById = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.quizId)
            .select("-questions.correctAnswer");

        if (!quiz) {
            return res.status(404).json({
                message: "Quiz not found"
            });
        }

        res.status(200).json({ quiz });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Submit Quiz and Save Result
const submitQuiz = async (req, res) => {
    try {
        const { answers } = req.body;

        if (!Array.isArray(answers)) {
            return res.status(400).json({
                message: "Please submit your answers"
            });
        }

        const quiz = await Quiz.findById(req.params.quizId);

        if (!quiz) {
            return res.status(404).json({
                message: "Quiz not found"
            });
        }

        if (
            answers.length !== quiz.questions.length ||
            answers.some(answer =>
                typeof answer !== "string" || !answer.trim()
            )
        ) {
            return res.status(400).json({
                message: "Please answer every question"
            });
        }

        let score = 0;

        quiz.questions.forEach((question, index) => {
            if (answers[index] === question.correctAnswer) {
                score++;
            }
        });

        const totalQuestions = quiz.questions.length;

        const percentage = totalQuestions
            ? Math.round((score / totalQuestions) * 100)
            : 0;

        const attempt = await QuizAttempt.create({
            student: req.user.id,
            quiz: quiz._id,
            answers,
            score,
            totalQuestions,
            percentage
        });

        res.status(200).json({
            message: "Quiz submitted and result saved successfully!",
            score,
            totalQuestions,
            percentage,
            attempt
        });

    } catch (error) {
        console.error("Quiz Submission Error:", error);

        res.status(500).json({
            message: error.message
        });
    }
};

// Get Student Quiz History
const getMyQuizAttempts = async (req, res) => {
    try {
        const attempts = await QuizAttempt.find({
            student: req.user.id
        })
            .populate("quiz", "title description")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: attempts.length,
            attempts
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createQuiz,
    getQuizzesByCourse,
    getQuizById,
    submitQuiz,
    getMyQuizAttempts
};