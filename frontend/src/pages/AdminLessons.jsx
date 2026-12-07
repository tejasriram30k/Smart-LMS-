
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function AdminLessons() {
    const navigate = useNavigate();

    const [lessons, setLessons] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const fetchLessons = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            if (!token) {
                throw new Error("Login token missing. Please log in again.");
            }

            const params = new URLSearchParams();

            if (search.trim()) {
                params.append("search", search.trim());
            }

            const response = await fetch(
                `http://localhost:5000/api/admin/lessons?${params.toString()}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to fetch lessons");
            }

            setLessons(data.lessons || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLessons();
    }, [search]);

    const deleteLesson = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this lesson?"
        );

        if (!confirmDelete) return;

        try {
            setError("");
            setMessage("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                `http://localhost:5000/api/admin/lessons/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete lesson");
            }

            setMessage("Lesson deleted successfully!");
            fetchLessons();

        } catch (err) {
            setError(err.message);
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    return (
        <div className="admin-layout">

            <aside className="admin-sidebar">
                <h2>Smart LMS</h2>
                <p className="admin-sidebar-label">ADMIN PANEL</p>

                <button
                    className="admin-nav"
                    onClick={() => navigate("/admin-dashboard")}
                >
                    🏠 Dashboard
                </button>

                <button
                    className="admin-nav"
                    onClick={() => navigate("/admin/users")}
                >
                    👥 User Management
                </button>

                <button
                    className="admin-nav"
                    onClick={() => navigate("/admin/courses")}
                >
                    📚 Course Management
                </button>

                <button className="admin-nav active">
                    📝 Lesson Management
                </button>

                <button
                    className="admin-nav"
                    onClick={() => navigate("/admin/quizzes")}
                >
                    📋 Quiz Management
                </button>

                <button
                    className="admin-nav"
                    onClick={() => navigate("/admin/enrollments")}
                >
                    🎓 Enrollment Management
                </button>

                <button
                    className="admin-nav"
                    onClick={() => navigate("/admin/reports")}
                >
                    📊 Reports & Analytics
                </button>

                <button className="admin-logout" onClick={logout}>
                    ↪ Logout
                </button>
            </aside>

            <main className="admin-main">

                <header className="admin-topbar">
                    <div>
                        <h2>Lesson Management</h2>
                        <p>View and manage all lessons on your platform.</p>
                    </div>

                    <span className="admin-role">Administrator</span>
                </header>

                <section className="admin-banner">
                    <div>
                        <h1>Manage Lessons</h1>
                        <p>
                            View lessons and the courses they belong to.
                            Search and manage your learning content.
                        </p>
                    </div>

                    <span>📝</span>
                </section>

                <section className="admin-section">

                    <h2>All Lessons</h2>
                    <p>Search lessons by title, description, or course name.</p>

                    <div className="admin-user-controls">

                        <input
                            type="text"
                            placeholder="Search lessons or courses..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <button onClick={fetchLessons}>
                            Refresh
                        </button>

                    </div>

                    <div className="admin-user-summary">
                        Total Lessons: <strong>{lessons.length}</strong>
                    </div>

                    {error && (
                        <p className="admin-user-error">{error}</p>
                    )}

                    {message && (
                        <p className="admin-user-message">{message}</p>
                    )}

                    {loading ? (
                        <p className="admin-user-message">
                            Loading lessons...
                        </p>
                    ) : lessons.length === 0 ? (
                        <p className="admin-user-message">
                            No lessons found.
                        </p>
                    ) : (

                        <div className="admin-user-table-wrapper">

                            <table className="admin-user-table">

                                <thead>
                                    <tr>
                                        <th>S.No</th>
                                        <th>Lesson Title</th>
                                        <th>Course</th>
                                        <th>Duration</th>
                                        <th>Order</th>
                                        <th>Created Date</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {lessons.map((lesson, index) => (
                                        <tr key={lesson._id}>

                                            <td>{index + 1}</td>

                                            <td>{lesson.title}</td>

                                            <td>
                                                {lesson.course?.title || "Course unavailable"}
                                            </td>

                                            <td>{lesson.duration}</td>

                                            <td>{lesson.order}</td>

                                            <td>
                                                {lesson.createdAt
                                                    ? new Date(lesson.createdAt).toLocaleDateString()
                                                    : "N/A"}
                                            </td>

                                            <td>
                                                <button
                                                    className="admin-course-delete"
                                                    onClick={() => deleteLesson(lesson._id)}
                                                >
                                                    Delete
                                                </button>
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>

                            </table>

                        </div>

                    )}

                </section>

            </main>

        </div>
    );
}

export default AdminLessons;
