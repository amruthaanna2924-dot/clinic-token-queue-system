import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const dashboard = user?.role === "DOCTOR"
        ? "/doctor"
        : "/receptionist";

    const handleLogout = () => {
        logout();
        navigate("/", { replace: true });
    };

    return (
        <nav
            className="text-white shadow-sm"
            style={{ backgroundColor: "#123047" }}
        >
            <div className="container-fluid px-3 px-md-4 py-3">

                <div className="d-flex flex-wrap
                                align-items-center
                                justify-content-between gap-3">

                    <NavLink
                        to={dashboard}
                        className="text-white text-decoration-none
                                   d-flex align-items-center gap-3"
                    >
                        <i
                            className="bi bi-hospital fs-2"
                            style={{ color: "#5eead4" }}
                        />

                        <div>
                            <h4 className="fw-bold mb-0">
                                ClinicFlow
                            </h4>

                            <small className="text-white-50">
                                Clinic Token Queue System
                            </small>
                        </div>
                    </NavLink>

                    {user && (
                        <div className="d-flex
                                        align-items-center gap-2">

                            <i className="bi bi-person-circle fs-3" />

                            <div>
                                <div className="fw-semibold">
                                    {user.name}
                                </div>

                                <small className="text-white-50">
                                    {user.role === "DOCTOR"
                                        ? "Doctor"
                                        : "Receptionist"}
                                </small>
                            </div>

                        </div>
                    )}

                </div>

                <hr className="border-light opacity-25" />

                <div className="d-flex flex-wrap
                                align-items-center gap-3">

                    <NavLink
                        to={dashboard}
                        className="text-white text-decoration-none"
                    >
                        <i className="bi bi-grid me-2" />
                        Dashboard
                    </NavLink>

                    <NavLink
                        to="/summary"
                        className="text-white text-decoration-none"
                    >
                        <i className="bi bi-bar-chart me-2" />
                        Daily Summary
                    </NavLink>

                    <NavLink
                        to="/display"
                        className="text-white text-decoration-none"
                    >
                        <i className="bi bi-display me-2" />
                        Live Queue
                    </NavLink>

                    <button
                        className="btn btn-outline-light btn-sm ms-auto"
                        onClick={handleLogout}
                    >
                        <i className="bi bi-box-arrow-right me-2" />
                        Logout
                    </button>

                </div>

            </div>
        </nav>
    );
}

export default Navbar;