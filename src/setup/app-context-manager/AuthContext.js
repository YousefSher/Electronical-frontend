import { createContext, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authStore } from "./authStore";

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [accessToken, setAccessToken] = useState(null);

    function logout() {
        setUser(null);
        setAccessToken(null);
        authStore.clear();
        navigate("/login");
    }

    const setToken = (t) => {
        setAccessToken(t);      // React state (UI)
        authStore.setToken(t);  // global store (API layer)
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                accessToken,
                setAccessToken,
                setToken,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}