
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function AdminEnrollments() {
    const navigate = useNavigate();

    const [enrollments, setEnrollments] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Fetch all enrollments
    const fetchEnrollments = async () => {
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
                `http://localhost:5000/api/admin/enrollments?${params.toString()}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to fetch enrollments"
                );
            }

            setEnrollments(data.enrollments || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEnrollments();
    }, [search]);

    // Delete enrollment
    const deleteEnrollment = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to remove this student enrollment?"
        );

        if (!confirmDelete) return;

        try {
            setError("");
            setMessage("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                `http://localhost:5000/api/admin/enrollments/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to delete enrollment"
                );
            }

            setMessage("Enrollment deleted successfully!");

            await fetchEnrollments();

        } catch (err) {
            setError(err.message);
        }
    };

    // Logout
    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    return (
        <div className="admin-layout">

            {/* SIDEBAR */}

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

                <button
                    className="admin-nav"
                    onClick={() => navigate("/admin/lessons")}
                >
                    📝 Lesson Management
                </button>

                <button
                    className="admin-nav"
                    onClick={() => navigate("/admin/quizzes")}
                >
                    📋 Quiz Management
                </button>

                <button className="admin-nav active">
                    🎓 Enrollment Management
                </button>

                <button
                    className="admin-nav"
                    onClick={() => navigate("/admin/reports")}
                >
                    📊 Reports & Analytics
                </button>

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
                        <h2>Enrollment Management</h2>

                        <p>
                            View and manage student course enrollments.
                        </p>
                    </div>

                    <span className="admin-role">
                        Administrator
                    </span>

                </header>

                {/* BANNER */}

                <section className="admin-banner">

                    <div>
                        <h1>Manage Enrollments</h1>

                        <p>
                            Monitor students enrolled in courses
                            across your learning platform.
                        </p>
                    </div>

                    <span>🎓</span>

                </section>

                {/* ENROLLMENT TABLE */}

                <section className="admin-section">

                    <h2>All Enrollments</h2>

                    <p>
                        Search enrollments by student name,
                        email, or course title.
                    </p>

                    {/* SEARCH */}

                    <div className="admin-user-controls">

                        <input
                            type="text"
                            placeholder="Search student or course..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <button onClick={fetchEnrollments}>
                            Refresh
                        </button>

                    </div>

                    {/* SUMMARY */}

                    <div className="admin-user-summary">
                        Total Enrollments:{" "}
                        <strong>{enrollments.length}</strong>
                    </div>

                    {/* MESSAGES */}

                    {error && (
                        <p className="admin-user-error">
                            {error}
                        </p>
                    )}

                    {message && (
                        <p className="admin-user-message">
                            {message}
                        </p>
                    )}

                    {/* LOADING */}

                    {loading ? (

                        <p className="admin-user-message">
                            Loading enrollments...
                        </p>

                    ) : enrollments.length === 0 ? (

                        <p className="admin-user-message">
                            No enrollments found.
                        </p>

                    ) : (

                        /* TABLE */

                        <div className="admin-user-table-wrapper">

                            <table className="admin-user-table">

                                <thead>
                                    <tr>
                                        <th>S.No</th>
                                        <th>Student Name</th>
                                        <th>Email</th>
                                        <th>Course</th>
                                        <th>Enrollment Date</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {enrollments.map((enrollment, index) => (

                                        <tr key={enrollment._id}>

                                            <td>{index + 1}</td>

                                            <td>
                                                {enrollment.student?.name || "Student unavailable"}
                                            </td>

                                            <td>
                                                {enrollment.student?.email || "N/A"}
                                            </td>

                                            <td>
                                                {enrollment.course?.title || "Course unavailable"}
                                            </td>

                                            <td>
                                                {enrollment.createdAt
                                                    ? new Date(
                                                        enrollment.createdAt
                                                    ).toLocaleDateString()
                                                    : "N/A"}
                                            </td>

                                            <td>

                                                <button
                                                    className="admin-course-delete"
                                                    onClick={() =>
                                                        deleteEnrollment(enrollment._id)
                                                    }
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

export default AdminEnrollments;
