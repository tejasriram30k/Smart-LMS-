
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function UserManagement() {
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [role, setRole] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchUsers = async () => {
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

            if (role !== "all") {
                params.append("role", role);
            }

            const response = await fetch(
                `http://localhost:5000/api/admin/users?${params.toString()}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to fetch users");
            }

            setUsers(data.users || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [search, role]);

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

                <button className="admin-nav active">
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
                        <h2>User Management</h2>
                        <p>View and manage registered students and teachers.</p>
                    </div>

                    <span className="admin-role">Administrator</span>
                </header>

                <section className="admin-banner">
                    <div>
                        <h1>Manage Users</h1>
                        <p>
                            View registered students and teachers
                            across your learning platform.
                        </p>
                    </div>
                    <span>👥</span>
                </section>

                <section className="admin-section">

                    <h2>Registered Users</h2>
                    <p>Search and filter your platform users.</p>

                    <div className="admin-user-controls">

                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <select
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                        >
                            <option value="all">All Users</option>
                            <option value="student">Students</option>
                            <option value="teacher">Teachers</option>
                        </select>

                        <button onClick={fetchUsers}>
                            Refresh
                        </button>

                    </div>

                    <div className="admin-user-summary">
                        Total Users: <strong>{users.length}</strong>
                    </div>

                    {error && (
                        <p className="admin-user-error">{error}</p>
                    )}

                    {loading ? (
                        <p className="admin-user-message">
                            Loading users...
                        </p>
                    ) : users.length === 0 ? (
                        <p className="admin-user-message">
                            No users found.
                        </p>
                    ) : (

                        <div className="admin-user-table-wrapper">
                            <table className="admin-user-table">
                                <thead>
                                    <tr>
                                        <th>S.No</th>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th>Registered Date</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {users.map((user, index) => (
                                        <tr key={user._id}>
                                            <td>{index + 1}</td>
                                            <td>{user.name}</td>
                                            <td>{user.email}</td>
                                            <td>
                                                <span className={`admin-user-role ${user.role}`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td>
                                                {new Date(user.createdAt).toLocaleDateString()}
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

export default UserManagement;
