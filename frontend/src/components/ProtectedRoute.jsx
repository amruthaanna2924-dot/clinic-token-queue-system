import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, allowedRoles }) {

    const { user, isAuthenticated } = useAuth();

    // Redirect unauthenticated users to login
    if (!isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    // Check whether the user has the required role
    if (allowedRoles && !allowedRoles.includes(user.role)) {

        const dashboard = user.role === "DOCTOR"
            ? "/doctor"
            : "/receptionist";

        return <Navigate to={dashboard} replace />;
    }

    // Allow access to the requested page
    return children;
}

export default ProtectedRoute;