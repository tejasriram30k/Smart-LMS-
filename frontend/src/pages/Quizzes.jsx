import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../App.css";

function Quizzes() {
    const { courseId } = useParams();
    const navigate = useNavigate();

    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem("token");

    useEffect(() => {
        const fetchQuizzes = async () => {
            try {
                const response = await fetch(
                    `http://localhost:5000/api/quizzes/course/${courseId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (response.ok) {
                    setQuizzes(data.quizzes || []);
                } else {
                    alert(data.message || "Unable to fetch quizzes.");
                }

            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchQuizzes();
    }, [courseId, token]);

    if (loading) {
        return <h2>Loading Quizzes...</h2>;
    }

    return (
        <div className="lessons-page">
            <div className="lessons-header">
                <p>SMART LMS ASSESSMENT</p>
                <h1>Available Quizzes</h1>
                <span>Test your knowledge and improve your skills.</span>
            </div>

            <div className="lessons-list">
                {quizzes.length === 0 ? (
                    <h3>No quizzes available for this course yet.</h3>
                ) : (
                    quizzes.map(quiz => (
                        <div className="lesson-card" key={quiz._id}>
                            <div className="lesson-details">
                                <h3>{quiz.title}</h3>
                                <p>{quiz.description}</p>
                                <p>
                                    Questions: {quiz.questions.length}
                                </p>

                                <button
                                    onClick={() =>
                                        navigate(`/take-quiz/${quiz._id}`)
                                    }
                                >
                                    Start Quiz
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <button onClick={() => navigate("/dashboard")}>
                Back to Dashboard
            </button>
        </div>
    );
}

export default Quizzes;