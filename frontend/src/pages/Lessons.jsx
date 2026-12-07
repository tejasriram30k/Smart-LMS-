
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "../App.css";

function Lessons() {
    const { courseId } = useParams();

    const [lessons, setLessons] = useState([]);
    const [completedIds, setCompletedIds] = useState([]);
    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem("token");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [lessonResponse, progressResponse] =
                    await Promise.all([
                        fetch(
                            `http://localhost:5000/api/lessons/course/${courseId}`
                        ),
                        fetch(
                            "http://localhost:5000/api/progress/my-progress",
                            {
                                headers: {
                                    Authorization: `Bearer ${token}`
                                }
                            }
                        )
                    ]);

                const lessonData = await lessonResponse.json();
                const progressData = await progressResponse.json();

                setLessons(lessonData.lessons || []);

                if (progressResponse.ok) {
                    const ids = (progressData.progress || [])
                        .filter((item) => item.course?._id === courseId)
                        .map((item) => item.lesson?._id)
                        .filter(Boolean);

                    setCompletedIds(ids);
                }
            } catch (error) {
                console.error("Error loading lessons:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [courseId, token]);

    const markCompleted = async (lessonId) => {
        try {
            const response = await fetch(
                "http://localhost:5000/api/progress/complete",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ lessonId })
                }
            );

            const data = await response.json();

            if (response.ok) {
                setCompletedIds((previous) =>
                    previous.includes(lessonId)
                        ? previous
                        : [...previous, lessonId]
                );
                alert("Lesson marked as completed!");
            } else {
                alert(data.message || "Unable to update progress");
            }
        } catch (error) {
            alert("Server connection failed");
        }
    };

    if (loading) {
        return <h2>Loading lessons...</h2>;
    }

    const percentage = lessons.length
        ? Math.round((completedIds.length / lessons.length) * 100)
        : 0;

    return (
        <div className="lessons-page">
            <div className="lessons-header">
                <p>MY LEARNING</p>
                <h1>Course Lessons</h1>
                <span>
                    Explore your lessons and continue learning.
                </span>
            </div>

            <div className="lessons-summary">
                <div>
                    <h2>{lessons.length}</h2>
                    <p>Total Lessons</p>
                </div>

                <div>
                    <h2>{completedIds.length}</h2>
                    <p>Completed Lessons</p>
                </div>

                <div>
                    <h2>{percentage}%</h2>
                    <p>Course Progress</p>
                </div>
            </div>

            <div className="progress-section">
                <h3>Your Learning Progress</h3>
                <div className="progress-bar">
                    <div
                        className="progress-fill"
                        style={{ width: `${percentage}%` }}
                    ></div>
                </div>
                <p>{percentage}% completed</p>
            </div>

            <div className="lessons-list">
                <h2>Learning Content</h2>

                {lessons.length === 0 ? (
                    <p>No lessons available yet.</p>
                ) : (
                    lessons.map((lesson) => {
                        const isCompleted = completedIds.includes(
                            lesson._id
                        );

                        return (
                            <div className="lesson-card" key={lesson._id}>
                                <div className="lesson-number">
                                    {lesson.order}
                                </div>

                                <div className="lesson-details">
                                    <h3>{lesson.title}</h3>
                                    <p>{lesson.description}</p>
                                    <span>
                                        Duration: {lesson.duration}
                                    </span>

                                    {lesson.videoUrl && (
                                        <p>
                                            <a
                                                href={lesson.videoUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                Watch Lesson
                                            </a>
                                        </p>
                                    )}
                                </div>

                                <div className="lesson-status">
                                    {isCompleted ? (
                                        <span className="completed-label">
                                            Completed ✓
                                        </span>
                                    ) : (
                                        <button
                                            onClick={() =>
                                                markCompleted(lesson._id)
                                            }
                                        >
                                            Mark as Completed
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}

export default Lessons;
