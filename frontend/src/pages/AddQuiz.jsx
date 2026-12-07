
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    GraduationCap,
    LayoutDashboard,
    BookOpen,
    ClipboardList,
    UserRound,
    LogOut,
    Bell,
    Menu,
    X,
    PlusCircle,
    FileText,
    CircleHelp,
    CheckCircle,
    Trash2
} from "lucide-react";
import "../App.css";

function AddQuiz() {
    const navigate = useNavigate();

    const [courses, setCourses] = useState([]);
    const [courseId, setCourseId] = useState("");
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [loadingCourses, setLoadingCourses] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    const [questions, setQuestions] = useState([
        {
            questionText: "",
            options: ["", "", "", ""],
            correctAnswer: ""
        }
    ]);

    const token = localStorage.getItem("token");

    let storedUser = {};
    try {
        storedUser = JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
        storedUser = {};
    }

    const firstName = storedUser.name?.split(" ")[0] || "Teacher";

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const response = await fetch(
                    "http://localhost:5000/api/courses"
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load courses.");
                }

                setCourses(
                    Array.isArray(data) ? data : data.courses || []
                );
            } catch (error) {
                console.error("Courses Error:", error);
                setMessage(error.message || "Unable to load courses.");
                setMessageType("error");
            } finally {
                setLoadingCourses(false);
            }
        };

        if (!token) {
            navigate("/");
            return;
        }

        fetchCourses();
    }, [navigate, token]);

    const updateQuestion = (index, field, value) => {
        setQuestions(previousQuestions =>
            previousQuestions.map((question, questionIndex) =>
                questionIndex === index
                    ? { ...question, [field]: value }
                    : question
            )
        );
    };

    const updateOption = (questionIndex, optionIndex, value) => {
        setQuestions(previousQuestions =>
            previousQuestions.map((question, index) => {
                if (index !== questionIndex) {
                    return question;
                }

                const updatedOptions = question.options.map(
                    (option, currentIndex) =>
                        currentIndex === optionIndex ? value : option
                );

                return {
                    ...question,
                    options: updatedOptions,
                    correctAnswer:
                        question.correctAnswer === question.options[optionIndex]
                            ? ""
                            : question.correctAnswer
                };
            })
        );
    };

    const addQuestion = () => {
        setQuestions(previousQuestions => [
            ...previousQuestions,
            {
                questionText: "",
                options: ["", "", "", ""],
                correctAnswer: ""
            }
        ]);
    };

    const removeQuestion = (index) => {
        if (questions.length === 1) {
            setMessage("A quiz must contain at least one question.");
            setMessageType("error");
            return;
        }

        setQuestions(previousQuestions =>
            previousQuestions.filter((_, questionIndex) => questionIndex !== index)
        );

        setMessage("");
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    const createQuiz = async (e) => {
        e.preventDefault();

        setMessage("");
        setMessageType("");

        if (!courseId || !title.trim() || !description.trim()) {
            setMessage("Please fill in all quiz details.");
            setMessageType("error");
            return;
        }

        const invalidQuestion = questions.some(question =>
            !question.questionText.trim() ||
            question.options.some(option => !option.trim()) ||
            !question.correctAnswer ||
            !question.options.includes(question.correctAnswer)
        );

        if (invalidQuestion) {
            setMessage(
                "Please complete every question and select its correct answer."
            );
            setMessageType("error");
            return;
        }

        setSubmitting(true);

        try {
            const response = await fetch(
                "http://localhost:5000/api/quizzes",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        courseId,
                        title: title.trim(),
                        description: description.trim(),
                        questions
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to create quiz.");
            }

            setMessage("Quiz created successfully!");
            setMessageType("success");

            setTimeout(() => {
                navigate("/teacher-dashboard");
            }, 1000);

        } catch (error) {
            console.error("Create Quiz Error:", error);
            setMessage(error.message || "Unable to connect to the server.");
            setMessageType("error");
        } finally {
            setSubmitting(false);
        }
    };

    const navItems = [
        {
            label: "Dashboard",
            path: "/teacher-dashboard",
            icon: LayoutDashboard
        },
        {
            label: "Add Course",
            path: "/add-course",
            icon: GraduationCap
        },
        {
            label: "Add Lesson",
            path: "/add-lesson",
            icon: BookOpen
        },
        {
            label: "Create Quiz",
            path: "/add-quiz",
            icon: ClipboardList
        }
    ];

    return (
        <div className="student-dashboard add-quiz-page">

            {/* TOP NAVIGATION */}

            <header className="dashboard-topbar">
                <div className="topbar-brand">
                    <div className="brand-icon">
                        <GraduationCap size={25} />
                    </div>
                    <span>Smart LMS</span>
                </div>

                <nav className={`topbar-nav ${menuOpen ? "show-menu" : ""}`}>
                    {navItems.map(item => {
                        const Icon = item.icon;

                        return (
                            <button
                                key={item.label}
                                className={`topbar-link ${
                                    item.label === "Create Quiz" ? "active" : ""
                                }`}
                                onClick={() => {
                                    navigate(item.path);
                                    setMenuOpen(false);
                                }}
                            >
                                <Icon size={17} />
                                {item.label}
                            </button>
                        );
                    })}
                </nav>

                <div className="topbar-actions">
                    <button
                        className="topbar-icon"
                        aria-label="Notifications"
                    >
                        <Bell size={19} />
                    </button>

                    <div className="topbar-user">
                        <div className="user-avatar">
                            <UserRound size={19} />
                        </div>
                        <span>{firstName}</span>
                    </div>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                        title="Logout"
                    >
                        <LogOut size={18} />
                    </button>
                </div>

                <button
                    className="mobile-menu-button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation"
                >
                    {menuOpen ? <X /> : <Menu />}
                </button>
            </header>

            {/* MAIN CONTENT */}

            <main className="dashboard-main add-quiz-main">

                {/* PAGE INTRODUCTION */}

                <section className="dashboard-welcome add-quiz-welcome">
                    <div>
                        <span className="welcome-label">
                            TEACHING MATERIALS
                        </span>

                        <h1>Create a New Quiz</h1>

                        <p>
                            Prepare questions and answers to test your
                            students' knowledge.
                        </p>
                    </div>

                    <div className="welcome-decoration">
                        <ClipboardList size={65} />
                    </div>
                </section>

                {/* QUIZ FORM */}

                <section className="add-quiz-section">

                    <div className="add-quiz-heading">
                        <div className="add-quiz-heading-icon">
                            <FileText size={23} />
                        </div>

                        <div>
                            <h2>Quiz Information</h2>
                            <p>
                                Enter the quiz details before adding questions.
                            </p>
                        </div>
                    </div>

                    {message && (
                        <div
                            className={`add-quiz-message ${messageType}`}
                            role="alert"
                        >
                            {message}
                        </div>
                    )}

                    <form onSubmit={createQuiz}>

                        {/* COURSE */}

                        <div className="add-quiz-field">
                            <label htmlFor="quiz-course">
                                Select Course <span>*</span>
                            </label>

                            <select
                                id="quiz-course"
                                value={courseId}
                                onChange={e => setCourseId(e.target.value)}
                                required
                                disabled={loadingCourses}
                            >
                                <option value="">
                                    {loadingCourses
                                        ? "Loading courses..."
                                        : "Choose a course"}
                                </option>

                                {courses.map(course => (
                                    <option
                                        key={course._id}
                                        value={course._id}
                                    >
                                        {course.title}
                                    </option>
                                ))}
                            </select>

                            {!loadingCourses && courses.length === 0 && (
                                <small>
                                    No courses available. Create a course first.
                                    <button
                                        type="button"
                                        className="add-quiz-inline-link"
                                        onClick={() => navigate("/add-course")}
                                    >
                                        Add Course
                                    </button>
                                </small>
                            )}
                        </div>

                        {/* TITLE */}

                        <div className="add-quiz-field">
                            <label htmlFor="quiz-title">
                                Quiz Title <span>*</span>
                            </label>

                            <div className="add-quiz-input-wrap">
                                <ClipboardList size={18} />

                                <input
                                    id="quiz-title"
                                    type="text"
                                    placeholder="Enter quiz title"
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {/* DESCRIPTION */}

                        <div className="add-quiz-field">
                            <label htmlFor="quiz-description">
                                Description <span>*</span>
                            </label>

                            <div className="add-quiz-textarea-wrap">
                                <FileText size={18} />

                                <textarea
                                    id="quiz-description"
                                    placeholder="Describe what this quiz covers..."
                                    value={description}
                                    onChange={e => setDescription(e.target.value)}
                                    rows={4}
                                    required
                                />
                            </div>
                        </div>

                        {/* QUESTIONS HEADER */}

                        <div className="add-quiz-questions-heading">
                            <div>
                                <h2>Quiz Questions</h2>
                                <p>
                                    Add questions and choose the correct answer.
                                </p>
                            </div>

                            <span className="add-quiz-count">
                                {questions.length}{" "}
                                {questions.length === 1 ? "Question" : "Questions"}
                            </span>
                        </div>

                        {/* QUESTION CARDS */}

                        <div className="add-quiz-question-list">

                            {questions.map((question, index) => (

                                <div
                                    className="add-quiz-question-card"
                                    key={index}
                                >

                                    <div className="add-quiz-question-top">
                                        <div className="add-quiz-question-number">
                                            <CircleHelp size={19} />
                                            <h3>Question {index + 1}</h3>
                                        </div>

                                        <button
                                            type="button"
                                            className="add-quiz-remove"
                                            onClick={() => removeQuestion(index)}
                                            title="Remove question"
                                        >
                                            <Trash2 size={17} />
                                            Remove
                                        </button>
                                    </div>

                                    <div className="add-quiz-field">
                                        <label>
                                            Question <span>*</span>
                                        </label>

                                        <input
                                            type="text"
                                            placeholder="Enter your question"
                                            value={question.questionText}
                                            onChange={e =>
                                                updateQuestion(
                                                    index,
                                                    "questionText",
                                                    e.target.value
                                                )
                                            }
                                            required
                                        />
                                    </div>

                                    <div className="add-quiz-options-heading">
                                        <h4>Answer Options</h4>
                                        <span>Enter all four options</span>
                                    </div>

                                    <div className="add-quiz-options-grid">

                                        {question.options.map(
                                            (option, optionIndex) => (

                                                <div
                                                    className="add-quiz-field"
                                                    key={optionIndex}
                                                >
                                                    <label>
                                                        Option {optionIndex + 1}
                                                        <span>*</span>
                                                    </label>

                                                    <input
                                                        type="text"
                                                        placeholder={`Enter option ${optionIndex + 1}`}
                                                        value={option}
                                                        onChange={e =>
                                                            updateOption(
                                                                index,
                                                                optionIndex,
                                                                e.target.value
                                                            )
                                                        }
                                                        required
                                                    />
                                                </div>

                                            )
                                        )}

                                    </div>

                                    <div className="add-quiz-field">
                                        <label>
                                            Correct Answer <span>*</span>
                                        </label>

                                        <select
                                            value={question.correctAnswer}
                                            onChange={e =>
                                                updateQuestion(
                                                    index,
                                                    "correctAnswer",
                                                    e.target.value
                                                )
                                            }
                                            required
                                        >
                                            <option value="">
                                                Select the correct answer
                                            </option>

                                            {question.options.map(
                                                (option, optionIndex) => (
                                                    <option
                                                        key={optionIndex}
                                                        value={option}
                                                        disabled={!option.trim()}
                                                    >
                                                        {option.trim()
                                                            ? option
                                                            : `Option ${optionIndex + 1}`}
                                                    </option>
                                                )
                                            )}
                                        </select>

                                        <small>
                                            Select the answer that students
                                            should choose.
                                        </small>
                                    </div>

                                    {question.correctAnswer && (
                                        <div className="add-quiz-correct-note">
                                            <CheckCircle size={16} />
                                            Correct answer selected
                                        </div>
                                    )}

                                </div>

                            ))}

                        </div>

                        {/* ADD QUESTION */}

                        <button
                            type="button"
                            className="add-quiz-add-question"
                            onClick={addQuestion}
                        >
                            <PlusCircle size={19} />
                            Add Another Question
                        </button>

                        {/* ACTIONS */}

                        <div className="add-quiz-actions">

                            <button
                                type="button"
                                className="add-quiz-cancel"
                                onClick={() => navigate("/teacher-dashboard")}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="add-quiz-submit"
                                disabled={
                                    submitting ||
                                    loadingCourses ||
                                    courses.length === 0
                                }
                            >
                                <ClipboardList size={18} />
                                {submitting ? "Creating Quiz..." : "Create Quiz"}
                            </button>

                        </div>

                    </form>
                </section>

            </main>
        </div>
    );
}

export default AddQuiz;
