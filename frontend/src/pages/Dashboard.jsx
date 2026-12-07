
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    GraduationCap,
    LayoutDashboard,
    BookOpen,
    ClipboardList,
    ChartNoAxesColumnIncreasing,
    UserRound,
    LogOut,
    Bell,
    CheckCircle,
    Clock,
    Menu,
    X,
    ArrowRight
} from "lucide-react";
import "../App.css";

function Dashboard() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [courses, setCourses] = useState([]);
    const [progress, setProgress] = useState([]);
    const [attempts, setAttempts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [menuOpen, setMenuOpen] = useState(false);

    const token = localStorage.getItem("token");

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                setError("");

                const headers = {
                    Authorization: `Bearer ${token}`
                };

                const [profileRes, coursesRes, progressRes, attemptsRes] =
                    await Promise.all([
                        fetch("http://localhost:5000/api/auth/profile", { headers }),
                        fetch("http://localhost:5000/api/enrollments/my-courses", { headers }),
                        fetch("http://localhost:5000/api/progress/my-progress", { headers }),
                        fetch("http://localhost:5000/api/quizzes/my-attempts", { headers })
                    ]);

                if (
                    !profileRes.ok ||
                    !coursesRes.ok ||
                    !progressRes.ok ||
                    !attemptsRes.ok
                ) {
                    throw new Error("Unable to load dashboard information.");
                }

                const profileData = await profileRes.json();
                const coursesData = await coursesRes.json();
                const progressData = await progressRes.json();
                const attemptsData = await attemptsRes.json();

                setProfile(profileData);
                setCourses(coursesData.courses || []);
                setProgress(
                    Array.isArray(progressData)
                        ? progressData
                        : progressData.progress || []
                );
                setAttempts(
                    Array.isArray(attemptsData)
                        ? attemptsData
                        : attemptsData.attempts || []
                );
            } catch (err) {
                console.error("Dashboard Error:", err);
                setError(err.message || "Unable to connect to the server.");
            } finally {
                setLoading(false);
            }
        };

        if (!token) {
            navigate("/");
            return;
        }

        fetchDashboardData();
    }, [navigate, token]);

    const completedLessons = progress.filter(
        item => item.completed === true
    ).length;

    const averageScore = attempts.length
        ? Math.round(
            attempts.reduce(
                (total, item) => total + Number(item.score || 0),
                0
            ) / attempts.length
        )
        : 0;

    const firstName =
        profile?.name?.split(" ")[0] ||
        profile?.user?.name?.split(" ")[0] ||
        "Student";

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    // Student-only navigation
    const navItems = [
        {
            label: "Dashboard",
            icon: LayoutDashboard,
            path: "/dashboard"
        },
        {
            label: "Courses",
            icon: BookOpen,
            path: "/courses"
        },
        {
            label: "Quiz History",
            icon: ChartNoAxesColumnIncreasing,
            path: "/quiz-history"
        }
    ];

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
                            STUDENT DASHBOARD
                        </span>
                        <h1>Welcome back, {firstName}!</h1>
                        <p>
                            Continue learning and keep making progress.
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

                {loading ? (
                    <div className="dashboard-loading">
                        Loading your dashboard...
                    </div>
                ) : (
                    <>
                        {/* STUDENT STATISTICS */}

                        <section className="dashboard-stats">
                            <div className="stat-card">
                                <div className="stat-icon blue">
                                    <BookOpen />
                                </div>
                                <div>
                                    <p>Enrolled Courses</p>
                                    <h2>{courses.length}</h2>
                                </div>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon green">
                                    <CheckCircle />
                                </div>
                                <div>
                                    <p>Completed Lessons</p>
                                    <h2>{completedLessons}</h2>
                                </div>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon purple">
                                    <ClipboardList />
                                </div>
                                <div>
                                    <p>Quizzes Attempted</p>
                                    <h2>{attempts.length}</h2>
                                </div>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon orange">
                                    <ChartNoAxesColumnIncreasing />
                                </div>
                                <div>
                                    <p>Average Score</p>
                                    <h2>{averageScore}%</h2>
                                </div>
                            </div>
                        </section>

                        {/* ENROLLED COURSES */}

                        <section className="dashboard-section">
                            <div className="section-heading">
                                <div>
                                    <h2>My Learning</h2>
                                    <p>Continue where you left off.</p>
                                </div>

                                <button
                                    className="view-all-button"
                                    onClick={() => navigate("/courses")}
                                >
                                    Explore Courses
                                    <ArrowRight size={16} />
                                </button>
                            </div>

                            {courses.length === 0 ? (
                                <div className="dashboard-empty">
                                    <div className="empty-icon">
                                        <BookOpen size={30} />
                                    </div>
                                    <h3>No enrolled courses yet</h3>
                                    <p>
                                        Explore available courses and start learning.
                                    </p>
                                    <button
                                        onClick={() => navigate("/courses")}
                                    >
                                        Browse Courses
                                    </button>
                                </div>
                            ) : (
                                <div className="dashboard-course-grid">
                                    {courses.map((course) => (
                                        <article
                                            className="dashboard-course-card"
                                            key={course._id}
                                        >
                                            <div className="course-card-banner">
                                                <div className="course-banner-icon">
                                                    <GraduationCap size={35} />
                                                </div>
                                                <span>
                                                    {course.category || "Learning"}
                                                </span>
                                            </div>

                                            <div className="course-card-content">
                                                <h3>{course.title}</h3>

                                                <p>
                                                    {course.description ||
                                                        "Continue learning and improve your skills."}
                                                </p>

                                                <div className="course-card-meta">
                                                    <span>
                                                        <Clock size={15} />
                                                        {course.duration || "Self-paced"}
                                                    </span>
                                                </div>

                                                <div className="course-card-actions">
                                                    <button
                                                        className="primary-course-button"
                                                        onClick={() =>
                                                            navigate(
                                                                `/lessons/${course._id}`
                                                            )
                                                        }
                                                    >
                                                        View Lessons
                                                    </button>

                                                    <button
                                                        className="secondary-course-button"
                                                        onClick={() =>
                                                            navigate(
                                                                `/quizzes/${course._id}`
                                                            )
                                                        }
                                                    >
                                                        Take Quiz
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* STUDENT QUICK ACCESS */}

                        <section className="dashboard-section quick-section">
                            <div className="section-heading">
                                <div>
                                    <h2>Quick Access</h2>
                                    <p>
                                        Go directly to your learning activities.
                                    </p>
                                </div>
                            </div>

                            <div className="quick-links-grid">
                                <button
                                    onClick={() => navigate("/courses")}
                                >
                                    <BookOpen />
                                    <span>Browse Courses</span>
                                    <ArrowRight size={17} />
                                </button>

                                <button
                                    onClick={() => navigate("/quiz-history")}
                                >
                                    <ClipboardList />
                                    <span>Quiz History</span>
                                    <ArrowRight size={17} />
                                </button>
                            </div>
                        </section>
                    </>
                )}
            </main>
        </div>
    );
}

export default Dashboard;
