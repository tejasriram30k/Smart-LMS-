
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

function Register() {
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("student");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const roles = [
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

    const handleRegister = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setMessage("");

            const response = await fetch(
                "http://localhost:5000/api/auth/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        password,
                        role
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Registration failed"
                );
            }

            setMessage(
                "Registration successful! Redirecting to login..."
            );

            setTimeout(() => {
                navigate("/");
            }, 1500);

        } catch (error) {
            console.error("Registration Error:", error);
            setMessage(
                error.message || "Failed to connect to server"
            );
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
                            Start your learning journey with Smart LMS!
                        </h1>

                        <p>
                            Create your account, discover new opportunities,
                            share knowledge, and grow with us.
                        </p>

                        <div className="lms-login-illustration">

                            <div className="lms-illustration-circle circle-one"></div>
                            <div className="lms-illustration-circle circle-two"></div>

                            <div className="lms-illustration-content">
                                <GraduationCap
                                    size={105}
                                    strokeWidth={1.2}
                                />

                                <div className="lms-illustration-book">
                                    <BookOpen
                                        size={55}
                                        strokeWidth={1.4}
                                    />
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

                {/* RIGHT REGISTER PANEL */}

                <section className="lms-login-right">

                    <div className="lms-login-form-container">

                        <div className="lms-login-heading">
                            <h2>Create Your Account</h2>
                            <p>Join Smart LMS and get started today</p>
                        </div>

                        {/* ROLE SELECTION */}

                        <div className="lms-register-role-selection">

                            {roles.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <button
                                        type="button"
                                        key={item.id}
                                        className={`lms-role-card ${
                                            role === item.id ? "selected" : ""
                                        }`}
                                        onClick={() => {
                                            setRole(item.id);
                                            setMessage("");
                                        }}
                                        aria-pressed={role === item.id}
                                    >

                                        <div className="lms-role-icon">
                                            <Icon
                                                size={35}
                                                strokeWidth={1.7}
                                            />
                                        </div>

                                        <h3>{item.title}</h3>
                                        <p>{item.description}</p>

                                        <span className="lms-role-check">
                                            {role === item.id ? "✓" : ""}
                                        </span>

                                    </button>
                                );
                            })}

                        </div>

                        <div className="lms-login-divider">
                            <span>ENTER YOUR DETAILS</span>
                        </div>

                        {/* REGISTRATION FORM */}

                        <form
                            className="lms-login-form"
                            onSubmit={handleRegister}
                        >

                            <div className="lms-login-field">
                                <label htmlFor="register-name">
                                    Full Name
                                </label>

                                <input
                                    id="register-name"
                                    type="text"
                                    placeholder="Enter your full name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    autoComplete="name"
                                    required
                                />
                            </div>

                            <div className="lms-login-field">
                                <label htmlFor="register-email">
                                    Email Address
                                </label>

                                <input
                                    id="register-email"
                                    type="email"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    autoComplete="email"
                                    required
                                />
                            </div>

                            <div className="lms-login-field">
                                <label htmlFor="register-password">
                                    Password
                                </label>

                                <div className="lms-password-wrapper">

                                    <input
                                        id="register-password"
                                        type={
                                            showPassword ? "text" : "password"
                                        }
                                        placeholder="Create a password"
                                        value={password}
                                        onChange={(e) =>
                                            setPassword(e.target.value)
                                        }
                                        minLength={6}
                                        autoComplete="new-password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="lms-password-toggle"
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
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

                            {/* MESSAGE */}

                            {message && (
                                <div
                                    className={`lms-login-message ${
                                        message.startsWith("Registration successful")
                                            ? "success"
                                            : "error"
                                    }`}
                                    role="alert"
                                >
                                    {message}
                                </div>
                            )}

                            {/* REGISTER BUTTON */}

                            <button
                                type="submit"
                                className="lms-login-button"
                                disabled={loading}
                            >
                                {loading
                                    ? "Creating Account..."
                                    : "Create Account"}
                            </button>

                        </form>

                        <p className="lms-register-text">
                            Already have an account?{" "}
                            <Link to="/">Login Here</Link>
                        </p>

                    </div>

                </section>

            </div>

        </div>
    );
}

export default Register;
