
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    GraduationCap,
    LayoutDashboard,
    BookOpen,
    ClipboardList,
    Users,
    UserRound,
    LogOut,
    Bell,
    Menu,
    X,
    Plus,
    ArrowRight
} from "lucide-react";
import "../App.css";

function TeacherDashboard() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [courses, setCourses] = useState([]);
    const [totalStudents, setTotalStudents] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [menuOpen, setMenuOpen] = useState(false);

    const token = localStorage.getItem("token");

    useEffect(() => {
        const fetchTeacherData = async () => {
            try {
                if (!token) {
                    navigate("/");
                    return;
                }

                const response = await fetch(
                    "http://localhost:5000/api/auth/profile",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load profile");
                }

                const teacher = data.user || data;

                if (teacher.role !== "teacher") {
                    navigate("/dashboard");
                    return;
                }

                setUser(teacher);

                const courseResponse = await fetch(
                    "http://localhost:5000/api/courses"
                );

                const courseData = await courseResponse.json();

                if (!courseResponse.ok) {
                    throw new Error("Unable to load courses");
                }

                const allCourses = Array.isArray(courseData)
                    ? courseData
                    : courseData.courses || [];

                const myCourses = allCourses.filter(
                    course =>
                        course.createdBy === teacher._id ||
                        course.createdBy?._id === teacher._id
                );

                setCourses(myCourses);

                const studentResponse = await fetch(
                    "http://localhost:5000/api/enrollments/teacher/student-count",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const studentData = await studentResponse.json();

                if (!studentResponse.ok) {
                    throw new Error(
                        studentData.message || "Unable to fetch student count"
                    );
                }

                setTotalStudents(studentData.totalStudents || 0);

            } catch (error) {
                console.error("Teacher Dashboard Error:", error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchTeacherData();

    }, [token, navigate]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    const firstName = user?.name?.split(" ")[0] || "Teacher";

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

    if (loading) {
        return (
            <div className="dashboard-loading">
                Loading Teacher Dashboard...
            </div>
        );
    }

    return (
        <div className="student-dashboard">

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
                                    item.label === "Dashboard" ? "active" : ""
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

            <main className="dashboard-main">

                <section className="dashboard-welcome">

                    <div>
                        <span className="welcome-label">
                            TEACHER DASHBOARD
                        </span>

                        <h1>Welcome back, {firstName}!</h1>

                        <p>
                            Manage your courses and learning materials.
                        </p>
                    </div>

                    <div className="welcome-decoration">
                        <GraduationCap size={65} />
                    </div>

                </section>

                {error && (
                    <div className="dashboard-error">
                        {error}
                    </div>
                )}

                {/* TEACHER STATISTICS */}

                <section className="dashboard-stats">

                    <div className="stat-card">
                        <div className="stat-icon blue">
                            <BookOpen />
                        </div>

                        <div>
                            <p>My Courses</p>
                            <h2>{courses.length}</h2>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon green">
                            <Users />
                        </div>

                        <div>
                            <p>Total Students</p>
                            <h2>{totalStudents}</h2>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon purple">
                            <ClipboardList />
                        </div>

                        <div>
                            <p>Quizzes Created</p>
                            <h2>—</h2>
                        </div>
                    </div>

                </section>

                {/* TEACHER QUICK ACTIONS */}

                <section className="dashboard-section">

                    <div className="section-heading">
                        <div>
                            <h2>Teaching Tools</h2>
                            <p>Create and manage your learning materials.</p>
                        </div>
                    </div>

                    <div className="quick-links-grid">

                        <button onClick={() => navigate("/add-course")}>
                            <GraduationCap />
                            <span>Add Course</span>
                            <ArrowRight size={17} />
                        </button>

                        <button onClick={() => navigate("/add-lesson")}>
                            <BookOpen />
                            <span>Add Lesson</span>
                            <ArrowRight size={17} />
                        </button>

                        <button onClick={() => navigate("/add-quiz")}>
                            <ClipboardList />
                            <span>Create Quiz</span>
                            <ArrowRight size={17} />
                        </button>

                    </div>

                </section>

                {/* MY COURSES */}

                <section className="dashboard-section">

                    <div className="section-heading">

                        <div>
                            <h2>My Courses</h2>
                            <p>Manage the courses you have created.</p>
                        </div>

                        <button
                            className="view-all-button"
                            onClick={() => navigate("/add-course")}
                        >
                            <Plus size={16} />
                            Add Course
                        </button>

                    </div>

                    {courses.length === 0 ? (

                        <div className="dashboard-empty">

                            <div className="empty-icon">
                                <BookOpen size={30} />
                            </div>

                            <h3>No Courses Created Yet</h3>

                            <p>
                                Create your first course to get started.
                            </p>

                            <button
                                onClick={() => navigate("/add-course")}
                            >
                                Create Course
                            </button>

                        </div>

                    ) : (

                        <div className="dashboard-course-grid">

                            {courses.map(course => (

                                <article
                                    className="dashboard-course-card"
                                    key={course._id}
                                >

                                    <div className="course-card-banner">

                                        <div className="course-banner-icon">
                                            <GraduationCap size={35} />
                                        </div>

                                        <span>
                                            {course.category || "General"}
                                        </span>

                                    </div>

                                    <div className="course-card-content">

                                        <h3>{course.title}</h3>

                                        <p>
                                            {course.description ||
                                                "Manage your course materials and lessons."}
                                        </p>

                                        <div className="course-card-actions">

                                            <button
                                                className="primary-course-button"
                                                onClick={() =>
                                                    navigate(`/lessons/${course._id}`)
                                                }
                                            >
                                                View Lessons
                                            </button>

                                            <button
                                                className="secondary-course-button"
                                                onClick={() =>
                                                    navigate(`/quizzes/${course._id}`)
                                                }
                                            >
                                                View Quizzes
                                            </button>

                                        </div>

                                    </div>

                                </article>

                            ))}

                        </div>

                    )}

                </section>

            </main>

        </div>
    );
}

export default TeacherDashboard;
