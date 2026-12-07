
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    GraduationCap,
    LayoutDashboard,
    BookOpen,
    ClipboardList,
    History,
    LogOut,
    Trophy,
    Target,
    CalendarDays,
    ArrowLeft,
    CheckCircle,
    Menu,
    X
} from "lucide-react";

import "../App.css";

function QuizHistory() {
    const navigate = useNavigate();

    const [attempts, setAttempts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [menuOpen, setMenuOpen] = useState(false);

    const token = localStorage.getItem("token");

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await fetch(
                    "http://localhost:5000/api/quizzes/my-attempts",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (response.ok) {
                    setAttempts(data.attempts || []);
                } else {
                    console.error(
                        data.message || "Unable to load quiz history."
                    );
                }
            } catch (error) {
                console.error("Quiz History Error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, [token]);

    const totalAttempts = attempts.length;

    const averagePercentage =
        totalAttempts > 0
            ? (
                attempts.reduce(
                    (total, attempt) =>
                        total + Number(attempt.percentage || 0),
                    0
                ) / totalAttempts
            ).toFixed(1)
            : 0;

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    return (
        <div className="quiz-history-page">

            {/* NAVIGATION BAR */}

            <nav className="quiz-history-navbar">

                <div
                    className="quiz-history-logo"
                    onClick={() => navigate("/dashboard")}
                >
                    <div className="quiz-history-logo-icon">
                        <GraduationCap size={25} />
                    </div>

                    <div>
                        <h2>Smart LMS</h2>
                        <span>Learning Management System</span>
                    </div>
                </div>

                <button
                    className="quiz-history-menu-toggle"
                    onClick={() => setMenuOpen(!menuOpen)}
                >
                    {menuOpen ? <X size={23} /> : <Menu size={23} />}
                </button>

                <div
                    className={`quiz-history-nav-links ${
                        menuOpen ? "active" : ""
                    }`}
                >
                    <button onClick={() => navigate("/dashboard")}>
                        <LayoutDashboard size={17} />
                        Dashboard
                    </button>

                    <button onClick={() => navigate("/courses")}>
                        <BookOpen size={17} />
                        Courses
                    </button>

                    <button
                        className="active"
                        onClick={() => setMenuOpen(false)}
                    >
                        <History size={17} />
                        Quiz History
                    </button>

                    <button
                        className="quiz-history-logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={17} />
                        Logout
                    </button>
                </div>

            </nav>

            {/* MAIN CONTENT */}

            <main className="quiz-history-main">

                {/* BLUE GRADIENT BANNER */}

                <section
                    className="quiz-history-blue-banner"
                    style={{
                        background: "linear-gradient(110deg, #1557b0, #2879df)",
                        borderRadius: "22px",
                        padding: "45px 55px",
                        minHeight: "210px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "25px",
                        marginBottom: "38px",
                        color: "#ffffff",
                        boxShadow: "0 8px 25px rgba(31, 100, 190, 0.12)"
                    }}
                >

                    <div style={{ flex: 1 }}>

                        <p
                            style={{
                                color: "#dceaff",
                                fontSize: "14px",
                                fontWeight: "700",
                                letterSpacing: "1.5px",
                                margin: "0 0 15px"
                            }}
                        >
                            YOUR LEARNING JOURNEY
                        </p>

                        <h1
                            style={{
                                color: "#ffffff",
                                fontSize: "34px",
                                fontWeight: "750",
                                margin: "0 0 12px"
                            }}
                        >
                            My Quiz History
                        </h1>

                        <p
                            style={{
                                color: "#edf5ff",
                                fontSize: "16px",
                                margin: 0,
                                lineHeight: "1.6"
                            }}
                        >
                            Track your quiz performance and review your
                            learning progress.
                        </p>

                    </div>

                    <div
                        style={{
                            width: "145px",
                            height: "145px",
                            minWidth: "145px",
                            borderRadius: "28px",
                            background: "rgba(255,255,255,0.16)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#ffffff"
                        }}
                    >
                        <GraduationCap size={82} strokeWidth={1.5} />
                    </div>

                </section>

                {/* BACK TO DASHBOARD */}

                <div style={{ marginBottom: "28px" }}>
                    <button
                        className="quiz-history-back-btn"
                        onClick={() => navigate("/dashboard")}
                    >
                        <ArrowLeft size={17} />
                        Back to Dashboard
                    </button>
                </div>

                {/* SUMMARY CARDS */}

                <section className="quiz-history-stats">

                    <div className="quiz-history-stat-card">

                        <div className="quiz-history-stat-icon blue">
                            <ClipboardList size={24} />
                        </div>

                        <div>
                            <p>Total Attempts</p>
                            <h2>{loading ? "--" : totalAttempts}</h2>
                            <span>Quizzes attempted</span>
                        </div>

                    </div>

                    <div className="quiz-history-stat-card">

                        <div className="quiz-history-stat-icon purple">
                            <Target size={24} />
                        </div>

                        <div>
                            <p>Average Percentage</p>
                            <h2>
                                {loading ? "--" : `${averagePercentage}%`}
                            </h2>
                            <span>Across all attempts</span>
                        </div>

                    </div>

                    <div className="quiz-history-stat-card">

                        <div className="quiz-history-stat-icon green">
                            <Trophy size={24} />
                        </div>

                        <div>
                            <p>Completed Quizzes</p>
                            <h2>{loading ? "--" : totalAttempts}</h2>
                            <span>Recorded quiz results</span>
                        </div>

                    </div>

                </section>

                {/* PREVIOUS ATTEMPTS */}

                <section className="quiz-history-section">

                    <div className="quiz-history-section-heading">

                        <div>
                            <h2>Previous Attempts</h2>
                            <p>
                                Review your scores and previous quiz
                                performances.
                            </p>
                        </div>

                        <span className="quiz-history-count">
                            {loading
                                ? "Loading..."
                                : `${totalAttempts} Attempts`}
                        </span>

                    </div>

                    {loading ? (

                        <div className="quiz-history-empty">
                            <div className="quiz-history-loading"></div>
                            <h3>Loading Quiz History...</h3>
                            <p>Please wait while we fetch your results.</p>
                        </div>

                    ) : attempts.length === 0 ? (

                        <div className="quiz-history-empty">

                            <div className="quiz-history-empty-icon">
                                <ClipboardList size={34} />
                            </div>

                            <h3>No Quiz Attempts Yet</h3>

                            <p>
                                You haven't attempted any quizzes.
                                Explore your courses and start learning!
                            </p>

                            <button
                                onClick={() => navigate("/courses")}
                            >
                                <BookOpen size={17} />
                                Explore Courses
                            </button>

                        </div>

                    ) : (

                        <div className="quiz-history-list">

                            {attempts.map((attempt) => {

                                const percentage = Number(
                                    attempt.percentage || 0
                                );

                                return (

                                    <div
                                        className="quiz-history-card"
                                        key={attempt._id}
                                    >

                                        <div className="quiz-history-card-top">

                                            <div className="quiz-history-card-icon">
                                                <BookOpen size={23} />
                                            </div>

                                            <div className="quiz-history-card-title">
                                                <h3>
                                                    {attempt.quiz?.title || "Quiz"}
                                                </h3>

                                                <span>
                                                    <CalendarDays size={14} />

                                                    {attempt.createdAt
                                                        ? new Date(
                                                            attempt.createdAt
                                                        ).toLocaleString()
                                                        : "Date unavailable"}
                                                </span>
                                            </div>

                                            <div className="quiz-history-status">
                                                <CheckCircle size={16} />
                                                Completed
                                            </div>

                                        </div>

                                        <div className="quiz-history-card-divider"></div>

                                        <div className="quiz-history-result">

                                            <div className="quiz-history-result-item">
                                                <span>Score</span>
                                                <h3>
                                                    {attempt.score} / {attempt.totalQuestions}
                                                </h3>
                                            </div>

                                            <div className="quiz-history-result-item">
                                                <span>Percentage</span>
                                                <h3 className="quiz-history-percentage">
                                                    {percentage}%
                                                </h3>
                                            </div>

                                            <div className="quiz-history-progress">

                                                <div className="quiz-history-progress-label">
                                                    <span>Performance</span>
                                                    <strong>{percentage}%</strong>
                                                </div>

                                                <div className="quiz-history-progress-track">
                                                    <div
                                                        className="quiz-history-progress-fill"
                                                        style={{
                                                            width: `${Math.min(
                                                                100,
                                                                Math.max(0, percentage)
                                                            )}%`
                                                        }}
                                                    ></div>
                                                </div>

                                            </div>

                                        </div>

                                    </div>

                                );
                            })}

                        </div>

                    )}

                </section>

            </main>

            {/* FOOTER */}

            <footer className="quiz-history-footer">
                <p>© 2026 Smart LMS. All rights reserved.</p>
                <p>Learn. Practice. Improve.</p>
            </footer>

        </div>
    );
}

export default QuizHistory;
