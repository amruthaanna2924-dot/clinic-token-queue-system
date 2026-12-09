import { createContext, useContext, useState } from "react";
import axiosClient from "../api/axiosClient";

const AuthContext = createContext(null);

// Restore the logged-in user after a page refresh
function getStoredUser() {
    try {
        const user = localStorage.getItem("user");
        const token = localStorage.getItem("token");

        return user && token ? JSON.parse(user) : null;
    } catch {
        return null;
    }
}

export function AuthProvider({ children }) {

    const [user, setUser] = useState(getStoredUser);

    // Save authentication details
    const saveSession = (data) => {

        const userDetails = {
            userId: data.userId,
            name: data.name,
            email: data.email,
            role: data.role
        };

        localStorage.setItem("token", data.token);

        localStorage.setItem(
            "user",
            JSON.stringify(userDetails)
        );

        setUser(userDetails);

        return userDetails;
    };

    // Login
    const login = async (credentials) => {

        const response = await axiosClient.post(
            "/auth/login",
            credentials
        );

        return saveSession(response.data);
    };

    // Register
    const register = async (userData) => {

        const response = await axiosClient.post(
            "/auth/register",
            userData
        );

        return saveSession(response.data);
    };

    // Logout
    const logout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                register,
                logout,
                isAuthenticated: !!user
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// Custom hook to access authentication context
export function useAuth() {
    return useContext(AuthContext);
}