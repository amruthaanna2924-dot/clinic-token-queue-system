import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ReceptionistDashboard from "./pages/ReceptionistDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import PublicDisplay from "./pages/PublicDisplay";
import ProtectedRoute from "./components/ProtectedRoute";
import DailySummary from "./pages/DailySummary";
function App() {

    return (
        <Routes>

            <Route
                path="/"
                element={<Login />}
            />

            <Route
                path="/register"
                element={<Register />}
            />

            <Route
                path="/receptionist"
                element={
                    <ProtectedRoute allowedRoles={["RECEPTIONIST"]}>
                        <ReceptionistDashboard />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/doctor"
                element={
                    <ProtectedRoute allowedRoles={["DOCTOR"]}>
                        <DoctorDashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/display"
                element={<PublicDisplay />}
            />
            <Route
                path="/summary"
                element={
                    <ProtectedRoute allowedRoles={["RECEPTIONIST", "DOCTOR"]}>
                        <DailySummary />
                    </ProtectedRoute>
                }
            />
            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />

        </Routes>
    );
}

export default App;