
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function AdminReports() {
    const navigate = useNavigate();

    const [reports, setReports] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchReports = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            if (!token) {
                throw new Error("Login token missing. Please log in again.");
            }

            const response = await fetch(
                "http://localhost:5000/api/admin/reports",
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
                    data.message || "Unable to fetch reports"
                );
            }

            setReports(data);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
    }, []);

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    const managementItems = [
        {
            title: "User Management",
            icon: "👥",
            path: "/admin/users"
        },
        {
            title: "Course Management",
            icon: "📚",
            path: "/admin/courses"
        },
        {
            title: "Lesson Management",
            icon: "📝",
            path: "/admin/lessons"
        },
        {
            title: "Quiz Management",
            icon: "📋",
            path: "/admin/quizzes"
        },
        {
            title: "Enrollment Management",
            icon: "🎓",
            path: "/admin/enrollments"
        },
        {
            title: "Reports & Analytics",
            icon: "📊",
            path: "/admin/reports"
        }
    ];

    const overview = reports?.overview;

    const statCards = [
        {
            title: "Students",
            value: overview?.totalStudents ?? 0,
            icon: "👨‍🎓",
            description: "Total registered students"
        },
        {
            title: "Teachers",
            value: overview?.totalTeachers ?? 0,
            icon: "👩‍🏫",
            description: "Total registered teachers"
        },
        {
            title: "Courses",
            value: overview?.totalCourses ?? 0,
            icon: "📚",
            description: "Total available courses"
        },
        {
            title: "Lessons",
            value: overview?.totalLessons ?? 0,
            icon: "📖",
            description: "Total created lessons"
        },
        {
            title: "Quizzes",
            value: overview?.totalQuizzes ?? 0,
            icon: "📋",
            description: "Total created quizzes"
        },
        {
            title: "Enrollments",
            value: overview?.totalEnrollments ?? 0,
            icon: "📊",
            description: "Total course enrollments"
        }
    ];

    const courseStats = reports?.courseEnrollmentStats || [];

    const maxEnrollment = Math.max(
        ...courseStats.map(course => course.enrollmentCount),
        1
    );

    return (
        <div className="admin-layout">

            {/* SIDEBAR - SAME AS ADMIN DASHBOARD */}

            <aside className="admin-sidebar">

                <h2>Smart LMS</h2>

                <p className="admin-sidebar-label">
                    ADMIN PANEL
                </p>

                <button
                    className="admin-nav"
                    onClick={() => navigate("/admin-dashboard")}
                >
                    🏠 Dashboard
                </button>

                {managementItems.map((item) => (
                    <button
                        className={`admin-nav ${
                            item.path === "/admin/reports" ? "active" : ""
                        }`}
                        key={item.title}
                        onClick={() => navigate(item.path)}
                    >
                        {item.icon} {item.title}
                    </button>
                ))}

                <button
                    className="admin-logout"
                    onClick={logout}
                >
                    ↪ Logout
                </button>

            </aside>

            {/* MAIN CONTENT */}

            <main className="admin-main">

                {/* TOPBAR */}

                <header className="admin-topbar">

                    <div>
                        <h2>Reports & Analytics</h2>

                        <p>
                            Monitor your LMS performance.
                        </p>
                    </div>

                    <span className="admin-role">
                        Administrator
                    </span>

                </header>

                {/* BANNER */}

                <section className="admin-banner">

                    <div>
                        <h1>Reports & Analytics</h1>

                        <p>
                            Get an overview of students, teachers,
                            courses, quizzes and enrollments.
                        </p>
                    </div>

                    <span>📊</span>

                </section>

                {/* LOADING */}

                {loading && (
                    <section className="admin-section">
                        <p>Loading reports...</p>
                    </section>
                )}

                {/* ERROR */}

                {!loading && error && (
                    <section className="admin-section">

                        <p style={{ color: "red" }}>
                            {error}
                        </p>

                        <button
                            className="admin-report-refresh"
                            onClick={fetchReports}
                        >
                            Try Again
                        </button>

                    </section>
                )}

                {/* REPORT CONTENT */}

                {!loading && !error && reports && (
                    <>

                        {/* PLATFORM OVERVIEW */}

                        <section className="admin-section">

                            <div className="admin-report-heading">

                                <div>
                                    <h2>Platform Overview</h2>

                                    <p>
                                        Overall learning platform statistics.
                                    </p>
                                </div>

                                <button
                                    className="admin-report-refresh"
                                    onClick={fetchReports}
                                >
                                    ↻ Refresh Reports
                                </button>

                            </div>

                            <div className="admin-stats">

                                {statCards.map((card) => (

                                    <div
                                        className="admin-stat-card"
                                        key={card.title}
                                    >

                                        <span>{card.icon}</span>

                                        <h3>{card.title}</h3>

                                        <h2>{card.value}</h2>

                                        <p>{card.description}</p>

                                    </div>

                                ))}

                            </div>

                        </section>

                        {/* COURSE ENROLLMENT ANALYTICS */}

                        <section className="admin-section">

                            <h2>Course Enrollment Analytics</h2>

                            <p>
                                Number of students enrolled in each course.
                            </p>

                            {courseStats.length === 0 ? (

                                <div className="admin-report-empty">

                                    <h3>No Enrollment Data</h3>

                                    <p>
                                        Course enrollment statistics will
                                        appear here when students enroll.
                                    </p>

                                </div>

                            ) : (

                                <div className="admin-report-chart">

                                    {courseStats.map((course, index) => (

                                        <div
                                            className="admin-report-bar-item"
                                            key={course.courseId || index}
                                        >

                                            <div className="admin-report-bar-info">

                                                <span>
                                                    {course.courseTitle}
                                                </span>

                                                <strong>
                                                    {course.enrollmentCount}
                                                </strong>

                                            </div>

                                            <div className="admin-report-bar-track">

                                                <div
                                                    className="admin-report-bar-fill"
                                                    style={{
                                                        width: `${
                                                            (course.enrollmentCount /
                                                            maxEnrollment) * 100
                                                        }%`
                                                    }}
                                                />

                                            </div>

                                        </div>

                                    ))}

                                </div>

                            )}

                        </section>

                        {/* PLATFORM SUMMARY */}

                        <section className="admin-section">

                            <h2>Platform Summary</h2>

                            <div className="admin-report-summary">

                                <p>
                                    Your LMS currently has{" "}
                                    <strong>
                                        {overview.totalStudents}
                                    </strong>{" "}
                                    students and{" "}
                                    <strong>
                                        {overview.totalTeachers}
                                    </strong>{" "}
                                    teachers.
                                </p>

                                <p>
                                    There are{" "}
                                    <strong>
                                        {overview.totalCourses}
                                    </strong>{" "}
                                    courses and{" "}
                                    <strong>
                                        {overview.totalLessons}
                                    </strong>{" "}
                                    lessons available.
                                </p>

                                <p>
                                    Students have made{" "}
                                    <strong>
                                        {overview.totalEnrollments}
                                    </strong>{" "}
                                    course enrollments.
                                </p>

                            </div>

                        </section>

                    </>
                )}

            </main>

        </div>
    );
}

export default AdminReports;
