
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    GraduationCap,
    LayoutDashboard,
    BookOpen,
    BookMarked,
    LogOut,
    Menu,
    X,
    PlusCircle,
    BookPlus,
    User,
    Clock,
    Tags,
    FileText,
    ArrowLeft,
    CheckCircle
} from "lucide-react";
import "../App.css";

function AddCourse() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: "",
        instructor: "",
        duration: ""
    });

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const token = localStorage.getItem("token");

    let user = {};
    try {
        user = JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
        user = {};
    }

    const userName = user.name || user.username || "User";

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));
    };

    // Submit new course
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!token) {
            alert("Please login first.");
            navigate("/");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                "http://localhost:5000/api/courses",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(formData)
                }
            );

            const data = await response.json();

            if (response.ok) {
                setSuccess("Course created successfully!");

                setFormData({
                    title: "",
                    description: "",
                    category: "",
                    instructor: "",
                    duration: ""
                });

                setTimeout(() => {
                    navigate("/courses");
                }, 1000);
            } else {
                setError(data.message || "Unable to create course.");
            }
        } catch (err) {
            console.error("Add course error:", err);
            setError("Unable to connect to the server. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    return (
        <div className="add-course-page">

            {/* TOP NAVIGATION */}
            <header className="dashboard-topbar">

                <div className="topbar-brand">
                    <div className="brand-icon">
                        <GraduationCap size={25} />
                    </div>
                    <span>Smart LMS</span>
                </div>

                <nav className="topbar-nav">
                    <button
                        className="topbar-link"
                        onClick={() => navigate("/dashboard")}
                    >
                        <LayoutDashboard size={17} />
                        Dashboard
                    </button>

                    <button
                        className="topbar-link"
                        onClick={() => navigate("/courses")}
                    >
                        <BookOpen size={17} />
                        Courses
                    </button>

                    <button
                        className="topbar-link"
                        onClick={() => navigate("/quiz-history")}
                    >
                        <BookMarked size={17} />
                        Quiz History
                    </button>
                </nav>

                <div className="topbar-actions">
                    <div className="topbar-user">
                        <div className="user-avatar">
                            {userName.charAt(0).toUpperCase()}
                        </div>
                        <span>{userName}</span>
                    </div>

                    <button
                        className="add-course-logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={17} />
                        Logout
                    </button>
                </div>

                <button
                    className="mobile-menu-button"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    aria-label="Toggle navigation"
                >
                    {mobileMenuOpen ? <X /> : <Menu />}
                </button>
            </header>

            {mobileMenuOpen && (
                <div className="add-course-mobile-menu">
                    <button onClick={() => navigate("/dashboard")}>
                        Dashboard
                    </button>

                    <button onClick={() => navigate("/courses")}>
                        Courses
                    </button>

                    <button onClick={() => navigate("/quiz-history")}>
                        Quiz History
                    </button>

                    <button onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            )}

            {/* MAIN CONTENT */}
            <main className="add-course-main">

                {/* WELCOME SECTION */}
                <section className="add-course-welcome">

                    <div>
                        <span className="add-course-welcome-label">
                            COURSE MANAGEMENT
                        </span>

                        <h1>Create a New Course</h1>

                        <p>
                            Add a new learning opportunity and help students
                            develop their knowledge and skills.
                        </p>
                    </div>

                    <div className="add-course-welcome-icon">
                        <BookPlus size={72} strokeWidth={1.4} />
                    </div>

                </section>

                {/* FORM SECTION */}
                <section className="add-course-content">

                    <div className="add-course-heading">
                        <div className="add-course-heading-icon">
                            <PlusCircle size={23} />
                        </div>

                        <div>
                            <h2>Course Information</h2>
                            <p>
                                Enter the details below to create your course.
                            </p>
                        </div>
                    </div>

                    <form
                        className="add-course-form-new"
                        onSubmit={handleSubmit}
                    >

                        {/* COURSE TITLE */}
                        <div className="add-course-field">
                            <label htmlFor="course-title">
                                <BookOpen size={16} />
                                Course Title
                            </label>

                            <input
                                id="course-title"
                                type="text"
                                name="title"
                                placeholder="Example: Introduction to Python"
                                value={formData.title}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* DESCRIPTION */}
                        <div className="add-course-field">
                            <label htmlFor="course-description">
                                <FileText size={16} />
                                Course Description
                            </label>

                            <textarea
                                id="course-description"
                                name="description"
                                placeholder="Write a short description about this course..."
                                value={formData.description}
                                onChange={handleChange}
                                rows="4"
                                required
                            />
                        </div>

                        {/* CATEGORY AND INSTRUCTOR */}
                        <div className="add-course-form-row">

                            <div className="add-course-field">
                                <label htmlFor="course-category">
                                    <Tags size={16} />
                                    Category
                                </label>

                                <input
                                    id="course-category"
                                    type="text"
                                    name="category"
                                    placeholder="Example: Programming"
                                    value={formData.category}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="add-course-field">
                                <label htmlFor="course-instructor">
                                    <User size={16} />
                                    Instructor
                                </label>

                                <input
                                    id="course-instructor"
                                    type="text"
                                    name="instructor"
                                    placeholder="Enter instructor name"
                                    value={formData.instructor}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                        </div>

                        {/* DURATION */}
                        <div className="add-course-field">
                            <label htmlFor="course-duration">
                                <Clock size={16} />
                                Course Duration
                            </label>

                            <input
                                id="course-duration"
                                type="text"
                                name="duration"
                                placeholder="Example: 6 Weeks"
                                value={formData.duration}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* SUCCESS MESSAGE */}
                        {success && (
                            <div className="add-course-success">
                                <CheckCircle size={19} />
                                {success}
                            </div>
                        )}

                        {/* ERROR MESSAGE */}
                        {error && (
                            <div className="add-course-error">
                                {error}
                            </div>
                        )}

                        {/* BUTTONS */}
                        <div className="add-course-form-actions">

                            <button
                                type="button"
                                className="add-course-cancel-button"
                                onClick={() => navigate("/dashboard")}
                            >
                                <ArrowLeft size={17} />
                                Back to Dashboard
                            </button>

                            <button
                                type="submit"
                                className="add-course-submit-button"
                                disabled={loading}
                            >
                                <PlusCircle size={18} />
                                {loading ? "Creating Course..." : "Create Course"}
                            </button>

                        </div>

                    </form>
                </section>

            </main>
        </div>
    );
}

export default AddCourse;
