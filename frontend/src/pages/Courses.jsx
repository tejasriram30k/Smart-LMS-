
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    BookOpen,
    Search,
    Clock,
    User,
    GraduationCap,
    ArrowLeft,
    LayoutDashboard,
    LogOut,
    Menu,
    X,
    BookMarked
} from "lucide-react";
import "../App.css";

function Courses() {
    const navigate = useNavigate();

    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [enrollingId, setEnrollingId] = useState(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const token = localStorage.getItem("token");

    let user = {};
    try {
        user = JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
        user = {};
    }

    const userName = user.name || user.username || "Student";

    // Fetch all available courses
    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const response = await fetch(
                    "http://localhost:5000/api/courses"
                );

                const data = await response.json();

                if (response.ok) {
                    setCourses(
                        Array.isArray(data)
                            ? data
                            : data.courses || []
                    );
                } else {
                    alert(data.message || "Unable to load courses.");
                }
            } catch (error) {
                console.error("Courses error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCourses();
    }, []);

    // Get available categories
    const categories = useMemo(() => {
        const uniqueCategories = [
            ...new Set(
                courses.map(course => course.category || "General")
            )
        ];

        return ["All", ...uniqueCategories];
    }, [courses]);

    // Search and filter courses
    const filteredCourses = useMemo(() => {
        return courses.filter(course => {
            const matchesSearch =
                (course.title || "")
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase()) ||
                (course.description || "")
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase()) ||
                (course.instructor || "")
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase());

            const matchesCategory =
                selectedCategory === "All" ||
                (course.category || "General") === selectedCategory;

            return matchesSearch && matchesCategory;
        });
    }, [courses, searchTerm, selectedCategory]);

    // Enroll in a course
    const handleEnroll = async (courseId) => {
        if (!token) {
            alert("Please login first.");
            navigate("/");
            return;
        }

        setEnrollingId(courseId);

        try {
            const response = await fetch(
                "http://localhost:5000/api/enrollments/enroll",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ courseId })
                }
            );

            const data = await response.json();

            if (response.ok) {
                alert("Successfully enrolled in the course!");
                navigate("/dashboard");
            } else {
                alert(data.message || "Unable to enroll.");
            }
        } catch (error) {
            console.error("Enrollment error:", error);
            alert("Unable to connect to the server.");
        } finally {
            setEnrollingId(null);
        }
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    return (
        <div className="courses-page">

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

                    <button className="topbar-link active">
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
                        className="courses-logout-button"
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
                <div className="courses-mobile-menu">
                    <button onClick={() => navigate("/dashboard")}>
                        Dashboard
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
            <main className="courses-main">

                {/* WELCOME SECTION */}
                <section className="courses-welcome">
                    <div>
                        <span className="courses-welcome-label">
                            LEARNING LIBRARY
                        </span>

                        <h1>Explore Courses</h1>

                        <p>
                            Discover new skills, explore subjects,
                            and continue your learning journey.
                        </p>
                    </div>

                    <div className="courses-welcome-icon">
                        <GraduationCap size={75} strokeWidth={1.4} />
                    </div>
                </section>

                {/* SEARCH AND FILTER */}
                <section className="courses-toolbar">

                    <div className="courses-search-box">
                        <Search size={20} />
                        <input
                            type="text"
                            placeholder="Search courses, topics or instructors..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="courses-filter-section">
                        <span className="courses-filter-label">
                            Category:
                        </span>

                        <div className="courses-category-list">
                            {categories.map(category => (
                                <button
                                    key={category}
                                    className={`category-filter-button ${
                                        selectedCategory === category
                                            ? "selected"
                                            : ""
                                    }`}
                                    onClick={() =>
                                        setSelectedCategory(category)
                                    }
                                >
                                    {category}
                                </button>
                            ))}
                        </div>
                    </div>
                </section>

                {/* COURSE HEADING */}
                <section className="courses-section">

                    <div className="courses-section-heading">
                        <div>
                            <h2>Available Courses</h2>
                            <p>
                                Choose a course and start learning today.
                            </p>
                        </div>

                        <span className="courses-count">
                            {filteredCourses.length} Courses
                        </span>
                    </div>

                    {/* LOADING */}
                    {loading ? (
                        <div className="courses-loading">
                            <div className="courses-spinner"></div>
                            <p>Loading courses...</p>
                        </div>

                    ) : filteredCourses.length === 0 ? (

                        /* EMPTY STATE */
                        <div className="courses-empty">
                            <div className="courses-empty-icon">
                                <BookOpen size={38} />
                            </div>

                            <h3>No Courses Found</h3>

                            <p>
                                {courses.length === 0
                                    ? "There are no courses available right now."
                                    : "Try changing your search or category filter."}
                            </p>

                            {(searchTerm || selectedCategory !== "All") && (
                                <button
                                    onClick={() => {
                                        setSearchTerm("");
                                        setSelectedCategory("All");
                                    }}
                                >
                                    Clear Filters
                                </button>
                            )}
                        </div>

                    ) : (

                        /* COURSE CARDS */
                        <div className="courses-page-grid">

                            {filteredCourses.map((course, index) => (

                                <article
                                    className="courses-page-card"
                                    key={course._id}
                                >

                                    <div className={`courses-card-banner courses-banner-${index % 4}`}>
                                        <div className="courses-card-icon">
                                            <BookOpen size={30} />
                                        </div>

                                        <span className="courses-card-category">
                                            {course.category || "General"}
                                        </span>
                                    </div>

                                    <div className="courses-card-content">

                                        <h3>{course.title}</h3>

                                        <p className="courses-card-description">
                                            {course.description ||
                                                "Explore this course and develop new skills."}
                                        </p>

                                        <div className="courses-card-details">

                                            <div>
                                                <User size={16} />
                                                <span>
                                                    {course.instructor || "Instructor"}
                                                </span>
                                            </div>

                                            <div>
                                                <Clock size={16} />
                                                <span>
                                                    {course.duration || "Flexible duration"}
                                                </span>
                                            </div>

                                        </div>

                                        <button
                                            className="courses-enroll-button"
                                            onClick={() =>
                                                handleEnroll(course._id)
                                            }
                                            disabled={enrollingId === course._id}
                                        >
                                            {enrollingId === course._id
                                                ? "Enrolling..."
                                                : "Enroll Now"}
                                            <span>→</span>
                                        </button>

                                    </div>
                                </article>
                            ))}

                        </div>
                    )}
                </section>

                {/* BACK BUTTON */}
                <div className="courses-back-section">
                    <button
                        className="courses-back-button"
                        onClick={() => navigate("/dashboard")}
                    >
                        <ArrowLeft size={17} />
                        Back to Dashboard
                    </button>
                </div>

            </main>
        </div>
    );
}

export default Courses;
