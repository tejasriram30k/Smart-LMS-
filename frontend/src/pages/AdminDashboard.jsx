
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function AdminDashboard() {
    const navigate = useNavigate();

    const [stats, setStats] = useState({
        totalStudents: 0,
        totalTeachers: 0,
        totalCourses: 0,
        totalQuizzes: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch Admin Dashboard Statistics
    useEffect(() => {
        const fetchStats = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    setError("Login token missing. Please log in again.");
                    setLoading(false);
                    return;
                }

                const response = await fetch(
                    "http://localhost:5000/api/admin/stats",
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json"
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Unable to fetch statistics"
                    );
                }

                setStats(data);
                setError("");

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    const managementItems = [
        {
            title: "User Management",
            description: "Manage students and teachers.",
            icon: "👥",
            path: "/admin/users"
        },
        {
            title: "Course Management",
            description: "View and manage all courses.",
            icon: "📚",
            path: "/admin/courses"
        },
        {
            title: "Lesson Management",
            description: "Manage learning materials and lessons.",
            icon: "📝",
            path: "/admin/lessons"
        },
        {
            title: "Quiz Management",
            description: "Manage quizzes and assessments.",
            icon: "📋",
            path: "/admin/quizzes"
        },
        {
            title: "Enrollment Management",
            description: "View student course enrollments.",
            icon: "🎓",
            path: "/admin/enrollments"
        },
        {
            title: "Reports & Analytics",
            description: "View learning activity and statistics.",
            icon: "📊",
            path: "/admin/reports"
        }
    ];

    return (
        <div className="admin-layout">

            {/* Sidebar */}
            <aside className="admin-sidebar">
                <h2>Smart LMS</h2>
                <p className="admin-sidebar-label">ADMIN PANEL</p>

                <button
                    className="admin-nav active"
                    onClick={() => navigate("/admin-dashboard")}
                >
                    🏠 Dashboard
                </button>

                {managementItems.map((item) => (
                    <button
                        className="admin-nav"
                        key={item.title}
                        onClick={() => navigate(item.path)}
                    >
                        {item.icon} {item.title}
                    </button>
                ))}

                <button className="admin-logout" onClick={logout}>
                    ↪ Logout
                </button>
            </aside>

            {/* Main Content */}
            <main className="admin-main">

                <header className="admin-topbar">
                    <div>
                        <h2>Admin Dashboard</h2>
                        <p>Welcome to your Smart LMS management panel.</p>
                    </div>

                    <span className="admin-role">
                        Administrator
                    </span>
                </header>

                <section className="admin-banner">
                    <div>
                        <h1>Welcome, Admin!</h1>
                        <p>
                            Manage your learning platform, users and
                            educational resources from one place.
                        </p>
                    </div>

                    <span>🎓</span>
                </section>

                {/* Statistics */}
                <section className="admin-section">
                    <h2>Platform Overview</h2>
                    <p>Manage and monitor your learning platform.</p>

                    {error && (
                        <p style={{ color: "red", marginTop: "15px" }}>
                            {error}
                        </p>
                    )}

                    <div className="admin-stats">

                        <div className="admin-stat-card">
                            <span>👨‍🎓</span>
                            <h3>Students</h3>
                            <h2>
                                {loading ? "..." : stats.totalStudents}
                            </h2>
                            <p>Total registered students</p>
                        </div>

                        <div className="admin-stat-card">
                            <span>👩‍🏫</span>
                            <h3>Teachers</h3>
                            <h2>
                                {loading ? "..." : stats.totalTeachers}
                            </h2>
                            <p>Total registered teachers</p>
                        </div>

                        <div className="admin-stat-card">
                            <span>📚</span>
                            <h3>Courses</h3>
                            <h2>
                                {loading ? "..." : stats.totalCourses}
                            </h2>
                            <p>Total available courses</p>
                        </div>

                        <div className="admin-stat-card">
                            <span>📋</span>
                            <h3>Quizzes</h3>
                            <h2>
                                {loading ? "..." : stats.totalQuizzes}
                            </h2>
                            <p>Total created quizzes</p>
                        </div>

                    </div>
                </section>

                {/* Management Sections */}
                <section className="admin-section">
                    <h2>Management Sections</h2>
                    <p>Select a section to manage your LMS.</p>

                    <div className="admin-management-grid">
                        {managementItems.map((item) => (
                            <div
                                className="admin-management-card"
                                key={item.title}
                            >
                                <span>{item.icon}</span>
                                <h3>{item.title}</h3>
                                <p>{item.description}</p>

                                <button
                                    onClick={() => navigate(item.path)}
                                >
                                    Open Section →
                                </button>
                            </div>
                        ))}
                    </div>
                </section>

            </main>
        </div>
    );
}

export default AdminDashboard;
