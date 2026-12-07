
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    GraduationCap,
    ShieldCheck,
    BookOpen,
    Eye,
    EyeOff
} from "lucide-react";
import "../App.css";

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [selectedRole, setSelectedRole] = useState("student");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const roles = [
        {
            id: "admin",
            title: "Admin",
            description: "Manage the platform",
            icon: ShieldCheck
        },
        {
            id: "student",
            title: "Student",
            description: "Explore and learn",
            icon: BookOpen
        },
        {
            id: "teacher",
            title: "Teacher",
            description: "Teach and manage courses",
            icon: GraduationCap
        }
    ];

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setMessage("");

            const response = await fetch(
                "http://localhost:5000/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Login failed");
            }

            // Verify that the selected role matches the account role.
            if (!data.user || data.user.role !== selectedRole) {
                throw new Error(
                    `This account is not registered as a ${selectedRole}. Please select the correct role.`
                );
            }

            // Save login information after role verification.
            localStorage.setItem("token", data.token);
            localStorage.setItem(
                "user",
                JSON.stringify(data.user)
            );

            setMessage("Login successful!");

            // Redirect according to the verified account role.
            if (data.user.role === "teacher") {
                navigate("/teacher-dashboard");
            } else if (data.user.role === "admin") {
                navigate("/admin-dashboard");
            } else {
                navigate("/dashboard");
            }

        } catch (error) {
            console.error("Login Error:", error);
            setMessage(error.message || "Failed to connect to server");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="lms-login-page">

            <div className="lms-login-container">

                {/* LEFT DESIGN PANEL */}

                <section className="lms-login-left">

                    <div className="lms-login-brand">
                        <div className="lms-login-brand-icon">
                            <GraduationCap size={35} />
                        </div>
                        <span>Smart LMS</span>
                    </div>

                    <div className="lms-login-left-content">
                        <h1>
                            Learning online is easier than ever before with Smart LMS!
                        </h1>

                        <p>
                            Learn new skills, share knowledge, and achieve
                            your goals with one simple learning platform.
                        </p>

                        <div className="lms-login-illustration">
                            <div className="lms-illustration-circle circle-one"></div>
                            <div className="lms-illustration-circle circle-two"></div>

                            <div className="lms-illustration-content">
                                <GraduationCap size={105} strokeWidth={1.2} />
                                <div className="lms-illustration-book">
                                    <BookOpen size={55} strokeWidth={1.4} />
                                </div>
                            </div>

                            <div className="lms-illustration-caption">
                                LEARN · TEACH · GROW
                            </div>
                        </div>
                    </div>

                    <div className="lms-login-left-footer">
                        Your learning journey starts here.
                    </div>

                </section>

                {/* RIGHT LOGIN PANEL */}

                <section className="lms-login-right">

                    <div className="lms-login-form-container">

                        <div className="lms-login-heading">
                            <h2>Welcome to Smart LMS!</h2>
                            <p>Choose your account type to continue</p>
                        </div>

                        {/* ROLE SELECTION */}

                        <div className="lms-role-selection">

                            {roles.map((role) => {
                                const Icon = role.icon;

                                return (
                                    <button
                                        type="button"
                                        key={role.id}
                                        className={`lms-role-card ${
                                            selectedRole === role.id ? "selected" : ""
                                        }`}
                                        onClick={() => {
                                            setSelectedRole(role.id);
                                            setMessage("");
                                        }}
                                        aria-pressed={selectedRole === role.id}
                                    >
                                        <div className="lms-role-icon">
                                            <Icon size={35} strokeWidth={1.7} />
                                        </div>

                                        <h3>{role.title}</h3>
                                        <p>{role.description}</p>

                                        <span className="lms-role-check">
                                            {selectedRole === role.id ? "✓" : ""}
                                        </span>
                                    </button>
                                );
                            })}

                        </div>

                        <div className="lms-login-divider">
                            <span>LOGIN WITH YOUR ACCOUNT</span>
                        </div>

                        {/* LOGIN FORM */}

                        <form
                            className="lms-login-form"
                            onSubmit={handleLogin}
                        >

                            <div className="lms-login-field">
                                <label htmlFor="login-email">
                                    Email Address
                                </label>

                                <input
                                    id="login-email"
                                    type="email"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    autoComplete="username"
                                    required
                                />
                            </div>

                            <div className="lms-login-field">
                                <label htmlFor="login-password">
                                    Password
                                </label>

                                <div className="lms-password-wrapper">
                                    <input
                                        id="login-password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter your password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        autoComplete="current-password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="lms-password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                    >
                                        {showPassword
                                            ? <EyeOff size={19} />
                                            : <Eye size={19} />
                                        }
                                    </button>
                                </div>
                            </div>

                            {message && (
                                <div
                                    className={`lms-login-message ${
                                        message === "Login successful!"
                                            ? "success"
                                            : "error"
                                    }`}
                                    role="alert"
                                >
                                    {message}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="lms-login-button"
                                disabled={loading}
                            >
                                {loading ? "Logging in..." : "Login"}
                            </button>

                        </form>

                        <p className="lms-register-text">
                            Don't have an account?{" "}
                            <Link to="/register">Register Here</Link>
                        </p>

                    </div>

                </section>

            </div>

        </div>
    );
}

export default Login;
