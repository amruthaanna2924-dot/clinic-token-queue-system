import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {

    const { login, user } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Redirect users who are already logged in
    if (user) {
        return (
            <Navigate
                to={user.role === "DOCTOR"
                    ? "/doctor"
                    : "/receptionist"}
                replace
            />
        );
    }

    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");
        setLoading(true);

        try {

            const loggedInUser = await login({
                email: email.trim(),
                password
            });

            const dashboard =
                loggedInUser.role === "DOCTOR"
                    ? "/doctor"
                    : "/receptionist";

            navigate(dashboard, { replace: true });

        } catch (err) {

            setError(
                err.response?.data?.message
                || "Unable to sign in. Please try again."
            );

        } finally {

            setLoading(false);
        }
    };

    return (
        <div
            className="min-vh-100 d-flex align-items-center
                       justify-content-center bg-light p-3"
        >
            <div
                className="card border-0 shadow-sm p-4 p-md-5"
                style={{
                    width: "100%",
                    maxWidth: "440px",
                    borderRadius: "20px"
                }}
            >

                <div className="text-center mb-4">

                    <i
                        className="bi bi-hospital"
                        style={{
                            fontSize: "48px",
                            color: "#087f8c"
                        }}
                    />

                    <h2 className="fw-bold mt-2">
                        ClinicFlow
                    </h2>

                    <p className="text-secondary">
                        Clinic Token Queue System
                    </p>

                </div>

                <h4 className="fw-semibold">
                    Welcome back
                </h4>

                <p className="text-secondary mb-4">
                    Sign in to manage your clinic queue.
                </p>

                {error && (
                    <div
                        className="alert alert-danger"
                        role="alert"
                    >
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="mb-3">

                        <label
                            htmlFor="email"
                            className="form-label"
                        >
                            Email address
                        </label>

                        <input
                            id="email"
                            type="email"
                            className="form-control"
                            placeholder="Enter your email"
                            value={email}
                            onChange={e =>
                                setEmail(e.target.value)
                            }
                            autoComplete="email"
                            required
                        />

                    </div>

                    <div className="mb-4">

                        <label
                            htmlFor="password"
                            className="form-label"
                        >
                            Password
                        </label>

                        <input
                            id="password"
                            type="password"
                            className="form-control"
                            placeholder="Enter your password"
                            value={password}
                            onChange={e =>
                                setPassword(e.target.value)
                            }
                            autoComplete="current-password"
                            required
                        />

                    </div>

                    <button
                        type="submit"
                        className="btn text-white w-100 py-2"
                        style={{
                            backgroundColor: "#087f8c"
                        }}
                        disabled={loading}
                    >

                        {loading ? (
                            <>
                                <span
                                    className="spinner-border
                                               spinner-border-sm me-2"
                                    aria-hidden="true"
                                />
                                Signing in...
                            </>
                        ) : "Sign In"}

                    </button>

                </form>

                <p className="text-center mt-4 mb-2">

                    Don't have an account?{" "}

                    <Link
                        to="/register"
                        className="text-decoration-none"
                    >
                        Register
                    </Link>

                </p>

                <hr />

                <Link
                    to="/display"
                    className="text-center text-decoration-none"
                >
                    <i className="bi bi-display me-2" />
                    View Live Queue
                </Link>

            </div>
        </div>
    );
}

export default Login;