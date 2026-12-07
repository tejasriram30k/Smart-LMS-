
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import "./App.css";

// Authentication Pages
import Login from "./pages/Login";
import Register from "./pages/Register";

// Student Pages
import Dashboard from "./pages/Dashboard";
import Courses from "./pages/Courses";
import Lessons from "./pages/Lessons";
import Quizzes from "./pages/Quizzes";
import TakeQuiz from "./pages/TakeQuiz";
import QuizHistory from "./pages/QuizHistory";

// Teacher Pages
import TeacherDashboard from "./pages/TeacherDashboard";
import AddCourse from "./pages/AddCourse";
import AddLesson from "./pages/AddLesson";
import AddQuiz from "./pages/AddQuiz";

// Admin Pages
import AdminDashboard from "./pages/AdminDashboard";
import UserManagement from "./pages/UserManagement";
import AdminCourses from "./pages/AdminCourses";
import AdminLessons from "./pages/AdminLessons";
import AdminQuizzes from "./pages/AdminQuizzes";
import AdminEnrollments from "./pages/AdminEnrollments";
import AdminReports from "./pages/AdminReports";

// =====================================
// GET USER ROLE
// =====================================

const getUserRole = () => {
    try {
        const user = JSON.parse(localStorage.getItem("user"));
        return user?.role || null;
    } catch {
        return null;
    }
};

// =====================================
// GET HOME PATH BASED ON USER ROLE
// =====================================

const getHomePath = () => {
    const role = getUserRole();

    if (role === "admin") {
        return "/admin-dashboard";
    }

    if (role === "teacher") {
        return "/teacher-dashboard";
    }

    if (role === "student") {
        return "/dashboard";
    }

    return "/";
};

// =====================================
// ROLE PROTECTED ROUTE
// =====================================

function RoleRoute({ children, allowedRoles }) {
    const token = localStorage.getItem("token");
    const role = getUserRole();

    if (!token) {
        return <Navigate to="/" replace />;
    }

    if (!allowedRoles.includes(role)) {
        return <Navigate to={getHomePath()} replace />;
    }

    return children;
}

// =====================================
// MAIN APP
// =====================================

function App() {
    return (
        <BrowserRouter>

            <Routes>

                {/* PUBLIC ROUTES */}

                <Route
                    path="/"
                    element={
                        getUserRole() ? (
                            <Navigate to={getHomePath()} replace />
                        ) : (
                            <Login />
                        )
                    }
                />

                <Route
                    path="/register"
                    element={<Register />}
                />


                {/* STUDENT ROUTES */}

                <Route
                    path="/dashboard"
                    element={
                        <RoleRoute allowedRoles={["student"]}>
                            <Dashboard />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/courses"
                    element={
                        <RoleRoute allowedRoles={["student"]}>
                            <Courses />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/lessons/:courseId"
                    element={
                        <RoleRoute allowedRoles={["student"]}>
                            <Lessons />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/quizzes/:courseId"
                    element={
                        <RoleRoute allowedRoles={["student"]}>
                            <Quizzes />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/take-quiz/:quizId"
                    element={
                        <RoleRoute allowedRoles={["student"]}>
                            <TakeQuiz />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/quiz-history"
                    element={
                        <RoleRoute allowedRoles={["student"]}>
                            <QuizHistory />
                        </RoleRoute>
                    }
                />


                {/* TEACHER ROUTES */}

                <Route
                    path="/teacher-dashboard"
                    element={
                        <RoleRoute allowedRoles={["teacher"]}>
                            <TeacherDashboard />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/add-course"
                    element={
                        <RoleRoute allowedRoles={["teacher"]}>
                            <AddCourse />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/add-lesson"
                    element={
                        <RoleRoute allowedRoles={["teacher"]}>
                            <AddLesson />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/add-quiz"
                    element={
                        <RoleRoute allowedRoles={["teacher"]}>
                            <AddQuiz />
                        </RoleRoute>
                    }
                />


                {/* ADMIN ROUTES */}

                <Route
                    path="/admin-dashboard"
                    element={
                        <RoleRoute allowedRoles={["admin"]}>
                            <AdminDashboard />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/admin/users"
                    element={
                        <RoleRoute allowedRoles={["admin"]}>
                            <UserManagement />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/admin/courses"
                    element={
                        <RoleRoute allowedRoles={["admin"]}>
                            <AdminCourses />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/admin/lessons"
                    element={
                        <RoleRoute allowedRoles={["admin"]}>
                            <AdminLessons />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/admin/quizzes"
                    element={
                        <RoleRoute allowedRoles={["admin"]}>
                            <AdminQuizzes />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/admin/enrollments"
                    element={
                        <RoleRoute allowedRoles={["admin"]}>
                            <AdminEnrollments />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/admin/reports"
                    element={
                        <RoleRoute allowedRoles={["admin"]}>
                            <AdminReports />
                        </RoleRoute>
                    }
                />


                {/* INVALID ROUTES */}

                <Route
                    path="*"
                    element={
                        <Navigate to={getHomePath()} replace />
                    }
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;
