
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function AdminQuizzes() {
    const navigate = useNavigate();

    const [quizzes, setQuizzes] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [selectedQuiz, setSelectedQuiz] = useState(null);

    const fetchQuizzes = async () => {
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
                `http://localhost:5000/api/admin/quizzes?${params.toString()}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to fetch quizzes");
            }

            setQuizzes(data.quizzes || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuizzes();
    }, [search]);

    const viewQuiz = async (id) => {
        try {
            setError("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                `http://localhost:5000/api/admin/quizzes/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to fetch quiz details");
            }

            setSelectedQuiz(data.quiz);

        } catch (err) {
            setError(err.message);
        }
    };

    const deleteQuiz = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this quiz?"
        );

        if (!confirmDelete) return;

        try {
            setError("");
            setMessage("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                `http://localhost:5000/api/admin/quizzes/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete quiz");
            }

            setMessage("Quiz deleted successfully!");
            setSelectedQuiz(null);

            await fetchQuizzes();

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

                <button
                    className="admin-nav"
                    onClick={() => navigate("/admin/lessons")}
                >
                    📝 Lesson Management
                </button>

                <button className="admin-nav active">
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
                        <h2>Quiz Management</h2>
                        <p>View and manage quizzes across your platform.</p>
                    </div>

                    <span className="admin-role">Administrator</span>

                </header>

                <section className="admin-banner">

                    <div>
                        <h1>Manage Quizzes</h1>

                        <p>
                            View quizzes, check their questions,
                            and manage assessment content.
                        </p>
                    </div>

                    <span>📋</span>

                </section>

                <section className="admin-section">

                    <h2>All Quizzes</h2>

                    <p>
                        Search quizzes by title, description,
                        or associated course.
                    </p>

                    <div className="admin-user-controls">

                        <input
                            type="text"
                            placeholder="Search quizzes or courses..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <button onClick={fetchQuizzes}>
                            Refresh
                        </button>

                    </div>

                    <div className="admin-user-summary">
                        Total Quizzes: <strong>{quizzes.length}</strong>
                    </div>

                    {error && (
                        <p className="admin-user-error">{error}</p>
                    )}

                    {message && (
                        <p className="admin-user-message">{message}</p>
                    )}

                    {loading ? (
                        <p className="admin-user-message">
                            Loading quizzes...
                        </p>
                    ) : quizzes.length === 0 ? (
                        <p className="admin-user-message">
                            No quizzes found.
                        </p>
                    ) : (

                        <div className="admin-user-table-wrapper">

                            <table className="admin-user-table">

                                <thead>
                                    <tr>
                                        <th>S.No</th>
                                        <th>Quiz Title</th>
                                        <th>Course</th>
                                        <th>Questions</th>
                                        <th>Created Date</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {quizzes.map((quiz, index) => (

                                        <tr key={quiz._id}>

                                            <td>{index + 1}</td>

                                            <td>{quiz.title}</td>

                                            <td>
                                                {quiz.course?.title || "Course unavailable"}
                                            </td>

                                            <td>
                                                {quiz.questions?.length || 0}
                                            </td>

                                            <td>
                                                {quiz.createdAt
                                                    ? new Date(quiz.createdAt).toLocaleDateString()
                                                    : "N/A"}
                                            </td>

                                            <td>

                                                <div className="admin-quiz-actions">

                                                    <button
                                                        className="admin-quiz-view"
                                                        onClick={() => viewQuiz(quiz._id)}
                                                    >
                                                        View
                                                    </button>

                                                    <button
                                                        className="admin-course-delete"
                                                        onClick={() => deleteQuiz(quiz._id)}
                                                    >
                                                        Delete
                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </section>

                {selectedQuiz && (

                    <section className="admin-section admin-quiz-details">

                        <div className="admin-quiz-details-header">

                            <div>
                                <h2>{selectedQuiz.title}</h2>

                                <p>{selectedQuiz.description}</p>
                            </div>

                            <button
                                className="admin-quiz-close"
                                onClick={() => setSelectedQuiz(null)}
                            >
                                Close
                            </button>

                        </div>

                        <p>
                            <strong>Course:</strong>{" "}
                            {selectedQuiz.course?.title || "Course unavailable"}
                        </p>

                        <p>
                            <strong>Total Questions:</strong>{" "}
                            {selectedQuiz.questions?.length || 0}
                        </p>

                        <div className="admin-quiz-question-list">

                            {selectedQuiz.questions?.map((question, index) => (

                                <div
                                    className="admin-quiz-question"
                                    key={index}
                                >

                                    <h4>
                                        Question {index + 1}: {question.questionText}
                                    </h4>

                                    <ul>
                                        {question.options?.map((option, optionIndex) => (
                                            <li key={optionIndex}>
                                                {option}
                                            </li>
                                        ))}
                                    </ul>

                                    <p>
                                        <strong>Correct Answer:</strong>{" "}
                                        {question.correctAnswer}
                                    </p>

                                </div>

                            ))}

                        </div>

                    </section>

                )}

            </main>

        </div>
    );
}

export default AdminQuizzes;
