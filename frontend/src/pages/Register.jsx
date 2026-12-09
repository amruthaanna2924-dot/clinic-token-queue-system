import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Register() {

    const { register, user } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "RECEPTIONIST"
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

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

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {

        event.preventDefault();
        setError("");

        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (!form.name.trim()) {
            setError("Name is required.");
            return;
        }

        setLoading(true);

        try {

            const registeredUser = await register({
                name: form.name.trim(),
                email: form.email.trim(),
                password: form.password,
                role: form.role
            });

            navigate(
                registeredUser.role === "DOCTOR"
                    ? "/doctor"
                    : "/receptionist",
                { replace: true }
            );

        } catch (err) {

            const fieldErrors =
                err.response?.data?.fieldErrors;

            setError(
                fieldErrors &&
                Object.keys(fieldErrors).length > 0
                    ? Object.values(fieldErrors).join(", ")
                    : err.response?.data?.message
                    || "Registration failed. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-vh-100 d-flex align-items-center
                        justify-content-center bg-light p-3">

            <div
                className="card border-0 shadow-sm p-4"
                style={{
                    width: "100%",
                    maxWidth: "480px",
                    borderRadius: "20px"
                }}
            >

                <div className="text-center mb-3">

                    <i
                        className="bi bi-hospital"
                        style={{
                            fontSize: "42px",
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
                    Create an account
                </h4>

                <p className="text-secondary">
                    Register to manage your clinic queue.
                </p>

                {error && (
                    <div className="alert alert-danger"
                         role="alert">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="mb-3">
                        <label htmlFor="name"
                               className="form-label">
                            Full name
                        </label>

                        <input
                            id="name"
                            name="name"
                            type="text"
                            className="form-control"
                            placeholder="Enter your full name"
                            value={form.name}
                            onChange={handleChange}
                            maxLength={100}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="email"
                               className="form-label">
                            Email address
                        </label>

                        <input
                            id="email"
                            name="email"
                            type="email"
                            className="form-control"
                            placeholder="Enter your email"
                            value={form.email}
                            onChange={handleChange}
                            maxLength={150}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="role"
                               className="form-label">
                            Register as
                        </label>

                        <select
                            id="role"
                            name="role"
                            className="form-select"
                            value={form.role}
                            onChange={handleChange}
                            required
                        >
                            <option value="RECEPTIONIST">
                                Receptionist
                            </option>

                            <option value="DOCTOR">
                                Doctor
                            </option>
                        </select>
                    </div>

                    <div className="mb-3">
                        <label htmlFor="password"
                               className="form-label">
                            Password
                        </label>

                        <input
                            id="password"
                            name="password"
                            type="password"
                            className="form-control"
                            placeholder="Minimum 8 characters"
                            value={form.password}
                            onChange={handleChange}
                            minLength={8}
                            maxLength={72}
                            autoComplete="new-password"
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label htmlFor="confirmPassword"
                               className="form-label">
                            Confirm password
                        </label>

                        <input
                            id="confirmPassword"
                            name="confirmPassword"
                            type="password"
                            className="form-control"
                            placeholder="Re-enter your password"
                            value={form.confirmPassword}
                            onChange={handleChange}
                            autoComplete="new-password"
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
                        {loading
                            ? "Creating account..."
                            : "Create Account"}
                    </button>

                </form>

                <p className="text-center mt-4 mb-0">
                    Already have an account?{" "}
                    <Link to="/"
                          className="text-decoration-none">
                        Sign In
                    </Link>
                </p>

            </div>
        </div>
    );
}

export default Register;