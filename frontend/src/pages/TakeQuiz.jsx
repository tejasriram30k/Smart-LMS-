import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../App.css";

function TakeQuiz() {
    const { quizId } = useParams();
    const navigate = useNavigate();

    const [quiz, setQuiz] = useState(null);
    const [answers, setAnswers] = useState([]);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const token = localStorage.getItem("token");

    useEffect(() => {
        const fetchQuiz = async () => {
            try {
                const response = await fetch(
                    `http://localhost:5000/api/quizzes/${quizId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (response.ok) {
                    setQuiz(data.quiz);
                    setAnswers(
                        new Array(data.quiz.questions.length).fill("")
                    );
                } else {
                    alert(data.message || "Unable to load quiz.");
                    navigate("/dashboard");
                }

            } catch (error) {
                console.error(error);
                alert("Unable to connect to server.");
            } finally {
                setLoading(false);
            }
        };

        fetchQuiz();
    }, [quizId, token, navigate]);

    const handleAnswerChange = (questionIndex, selectedAnswer) => {
        const updatedAnswers = [...answers];

        updatedAnswers[questionIndex] = selectedAnswer;

        setAnswers(updatedAnswers);
    };

    const handleSubmit = async () => {
        if (answers.some(answer => !answer)) {
            alert("Please answer all questions before submitting.");
            return;
        }

        try {
            setSubmitting(true);

            const response = await fetch(
                `http://localhost:5000/api/quizzes/${quizId}/submit`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ answers })
                }
            );

            const data = await response.json();

            if (response.ok) {
                setResult(data);
            } else {
                alert(data.message || "Unable to submit quiz.");
            }

        } catch (error) {
            console.error(error);
            alert("Unable to connect to server.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <h2>Loading Quiz...</h2>;
    }

    if (!quiz) {
        return <h2>Quiz not found.</h2>;
    }

    return (
        <div className="lessons-page">
            <div className="lessons-header">
                <p>SMART LMS ASSESSMENT</p>
                <h1>{quiz.title}</h1>
                <span>{quiz.description}</span>
            </div>

            {result ? (
                <div className="lessons-list">
                    <h2>Quiz Result</h2>

                    <h1>
                        {result.score} / {result.totalQuestions}
                    </h1>

                    <h2>{result.percentage}%</h2>

                    <p>
                        Your quiz result has been saved successfully!
                    </p>

                    <button onClick={() => navigate("/dashboard")}>
                        Back to Dashboard
                    </button>
                </div>
            ) : (
                <div className="lessons-list">
                    {quiz.questions.map((question, index) => (
                        <div className="lesson-card" key={index}>
                            <div className="lesson-details">
                                <h3>Question {index + 1}</h3>
                                <h3>{question.questionText}</h3>

                                {question.options.map((option, optionIndex) => (
                                    <label
                                        key={optionIndex}
                                        style={{
                                            display: "block",
                                            margin: "12px 0",
                                            cursor: "pointer"
                                        }}
                                    >
                                        <input
                                            type="radio"
                                            name={`question-${index}`}
                                            value={option}
                                            checked={answers[index] === option}
                                            onChange={() =>
                                                handleAnswerChange(
                                                    index,
                                                    option
                                                )
                                            }
                                            style={{ marginRight: "10px" }}
                                        />

                                        {option}
                                    </label>
                                ))}
                            </div>
                        </div>
                    ))}

                    <button
                        onClick={handleSubmit}
                        disabled={submitting}
                    >
                        {submitting ? "Submitting..." : "Submit Quiz"}
                    </button>
                </div>
            )}
        </div>
    );
}

export default TakeQuiz;