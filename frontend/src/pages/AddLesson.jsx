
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
    Video,
    Clock,
    ListOrdered,
    FileText,
    PlusCircle
} from "lucide-react";
import "../App.css";

function AddLesson() {
    const navigate = useNavigate();

    const [courses, setCourses] = useState([]);
    const [loadingCourses, setLoadingCourses] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    const [formData, setFormData] = useState({
        courseId: "",
        title: "",
        description: "",
        videoUrl: "",
        duration: "",
        order: 1
    });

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

                const courseList = Array.isArray(data)
                    ? data
                    : data.courses || [];

                setCourses(courseList);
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

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: name === "order" ? Number(value) : value
        }));
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setMessageType("");
        setSubmitting(true);

        try {
            const response = await fetch(
                "http://localhost:5000/api/lessons",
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

            if (!response.ok) {
                throw new Error(data.message || "Unable to add lesson.");
            }

            setMessage("Lesson added successfully!");
            setMessageType("success");

            setFormData({
                courseId: "",
                title: "",
                description: "",
                videoUrl: "",
                duration: "",
                order: 1
            });
        } catch (error) {
            console.error("Add Lesson Error:", error);
            setMessage(error.message || "Server connection failed.");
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
        <div className="student-dashboard add-lesson-page">

            {/* TOP NAVIGATION */}

            <header className="dashboard-topbar">
                <div className="topbar-brand">
                    <div className="brand-icon">
                        <GraduationCap size={25} />
                    </div>
                    <span>Smart LMS</span>
                </div>

                <nav className={`topbar-nav ${menuOpen ? "show-menu" : ""}`}>
                    {navItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <button
                                key={item.label}
                                className={`topbar-link ${
                                    item.label === "Add Lesson" ? "active" : ""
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

            <main className="dashboard-main add-lesson-main">

                {/* PAGE INTRODUCTION */}

                <section className="dashboard-welcome add-lesson-welcome">
                    <div>
                        <span className="welcome-label">
                            TEACHING MATERIALS
                        </span>

                        <h1>Add a New Lesson</h1>

                        <p>
                            Create a lesson and add it to one of your courses.
                        </p>
                    </div>

                    <div className="welcome-decoration">
                        <BookOpen size={65} />
                    </div>
                </section>

                {/* FORM SECTION */}

                <section className="add-lesson-section">

                    <div className="add-lesson-heading">
                        <div className="add-lesson-heading-icon">
                            <PlusCircle size={23} />
                        </div>

                        <div>
                            <h2>Lesson Information</h2>
                            <p>
                                Enter the details below to publish your lesson.
                            </p>
                        </div>
                    </div>

                    {message && (
                        <div
                            className={`add-lesson-message ${messageType}`}
                            role="alert"
                        >
                            {message}
                        </div>
                    )}

                    <form
                        className="add-lesson-form"
                        onSubmit={handleSubmit}
                    >

                        {/* COURSE SELECTION */}

                        <div className="add-lesson-field full-width">
                            <label htmlFor="courseId">
                                Select Course <span>*</span>
                            </label>

                            <select
                                id="courseId"
                                name="courseId"
                                value={formData.courseId}
                                onChange={handleChange}
                                required
                                disabled={loadingCourses}
                            >
                                <option value="">
                                    {loadingCourses
                                        ? "Loading courses..."
                                        : "Choose a course"}
                                </option>

                                {courses.map((course) => (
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
                                    No courses found. Create a course first.
                                    <button
                                        type="button"
                                        className="add-lesson-inline-link"
                                        onClick={() => navigate("/add-course")}
                                    >
                                        Add Course
                                    </button>
                                </small>
                            )}
                        </div>

                        {/* LESSON TITLE */}

                        <div className="add-lesson-field full-width">
                            <label htmlFor="title">
                                Lesson Title <span>*</span>
                            </label>

                            <div className="add-lesson-input-wrap">
                                <BookOpen size={18} />

                                <input
                                    id="title"
                                    type="text"
                                    name="title"
                                    placeholder="Enter lesson title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        {/* DESCRIPTION */}

                        <div className="add-lesson-field full-width">
                            <label htmlFor="description">
                                Lesson Description <span>*</span>
                            </label>

                            <div className="add-lesson-textarea-wrap">
                                <FileText size={18} />

                                <textarea
                                    id="description"
                                    name="description"
                                    placeholder="Describe what students will learn in this lesson..."
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows={5}
                                    required
                                />
                            </div>
                        </div>

                        {/* VIDEO URL */}

                        <div className="add-lesson-field full-width">
                            <label htmlFor="videoUrl">
                                Video URL
                                <span className="optional-label">
                                    Optional
                                </span>
                            </label>

                            <div className="add-lesson-input-wrap">
                                <Video size={18} />

                                <input
                                    id="videoUrl"
                                    type="url"
                                    name="videoUrl"
                                    placeholder="https://example.com/video"
                                    value={formData.videoUrl}
                                    onChange={handleChange}
                                />
                            </div>

                            <small>
                                Add a video link if your lesson includes
                                video content.
                            </small>
                        </div>

                        {/* DURATION AND ORDER */}

                        <div className="add-lesson-form-row">

                            <div className="add-lesson-field">
                                <label htmlFor="duration">
                                    Lesson Duration <span>*</span>
                                </label>

                                <div className="add-lesson-input-wrap">
                                    <Clock size={18} />

                                    <input
                                        id="duration"
                                        type="text"
                                        name="duration"
                                        placeholder="e.g. 20 minutes"
                                        value={formData.duration}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="add-lesson-field">
                                <label htmlFor="order">
                                    Lesson Number <span>*</span>
                                </label>

                                <div className="add-lesson-input-wrap">
                                    <ListOrdered size={18} />

                                    <input
                                        id="order"
                                        type="number"
                                        name="order"
                                        min="1"
                                        value={formData.order}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                        </div>

                        {/* FORM BUTTONS */}

                        <div className="add-lesson-actions">

                            <button
                                type="button"
                                className="add-lesson-cancel"
                                onClick={() => navigate("/teacher-dashboard")}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="add-lesson-submit"
                                disabled={
                                    submitting ||
                                    loadingCourses ||
                                    courses.length === 0
                                }
                            >
                                <PlusCircle size={18} />

                                {submitting
                                    ? "Adding Lesson..."
                                    : "Add Lesson"}
                            </button>

                        </div>

                    </form>
                </section>

            </main>
        </div>
    );
}

export default AddLesson;
