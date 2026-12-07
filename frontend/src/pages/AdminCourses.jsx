
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function AdminCourses() {
    const navigate = useNavigate();

    const [courses, setCourses] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const fetchCourses = async () => {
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
                `http://localhost:5000/api/admin/courses?${params.toString()}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to fetch courses");
            }

            setCourses(data.courses || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCourses();
    }, [search]);

    const deleteCourse = async (courseId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this course?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setMessage("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                `http://localhost:5000/api/admin/courses/${courseId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete course");
            }

            setMessage("Course deleted successfully!");

            await fetchCourses();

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

            {/* SIDEBAR */}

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

                <button className="admin-nav active">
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


            {/* MAIN CONTENT */}

            <main className="admin-main">

                {/* TOPBAR */}

                <header className="admin-topbar">

                    <div>
                        <h2>Course Management</h2>
                        <p>View and manage all courses on your platform.</p>
                    </div>

                    <span className="admin-role">
                        Administrator
                    </span>

                </header>


                {/* BLUE BANNER */}

                <section className="admin-banner">

                    <div>
                        <h1>Manage Courses</h1>

                        <p>
                            View, search and manage courses
                            created by your teachers.
                        </p>
                    </div>

                    <span>📚</span>

                </section>


                {/* COURSE SECTION */}

                <section className="admin-section">

                    <h2>Available Courses</h2>

                    <p>
                        Search and manage courses available
                        on your learning platform.
                    </p>


                    {/* SEARCH CONTROLS */}

                    <div className="admin-user-controls">

                        <input
                            type="text"
                            placeholder="Search courses by title..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <button onClick={fetchCourses}>
                            Refresh
                        </button>

                    </div>


                    {/* COURSE COUNT */}

                    <div className="admin-user-summary">
                        Total Courses: <strong>{courses.length}</strong>
                    </div>


                    {/* SUCCESS MESSAGE */}

                    {message && (
                        <p className="admin-user-message">
                            {message}
                        </p>
                    )}


                    {/* ERROR MESSAGE */}

                    {error && (
                        <p className="admin-user-error">
                            {error}
                        </p>
                    )}


                    {/* COURSE TABLE */}

                    {loading ? (

                        <p className="admin-user-message">
                            Loading courses...
                        </p>

                    ) : courses.length === 0 ? (

                        <p className="admin-user-message">
                            No courses found.
                        </p>

                    ) : (

                        <div className="admin-user-table-wrapper">

                            <table className="admin-user-table">

                                <thead>
                                    <tr>
                                        <th>S.No</th>
                                        <th>Course Title</th>
                                        <th>Description</th>
                                        <th>Category</th>
                                        <th>Instructor</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {courses.map((course, index) => (

                                        <tr key={course._id}>

                                            <td>{index + 1}</td>

                                            <td>
                                                <strong>{course.title}</strong>
                                            </td>

                                            <td>
                                                {course.description || "N/A"}
                                            </td>

                                            <td>
                                                {course.category || "N/A"}
                                            </td>

                                            <td>
                                                {course.createdBy?.name || "Unknown"}
                                            </td>

                                            <td>
                                                <button
                                                    className="admin-course-delete"
                                                    onClick={() => deleteCourse(course._id)}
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

export default AdminCourses;
