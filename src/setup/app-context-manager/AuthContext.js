import { createContext, useContext, useState, useEffect, useRef } from "react";
import { jwtDecode } from "jwt-decode";
import { authStore } from "./authStore";
import { refreshAccessTokenApi,logoutApi } from "../auth/authAPI.js";
const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [accessToken, setAccessToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const initialized = useRef(false);

    useEffect(() => {
        if (initialized.current) return;
        initialized.current = true;

        async function init() {
            try {
                const data = await refreshAccessTokenApi();
                const token = data?.jwt || data?.JWT;
                if (token) {
                    const decoded = jwtDecode(token);
                    setToken(token);
                    setUserData({
                        userId: decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"],
                        role: decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"],
                        email: data.email || null,
                        username: data.username || null,
                        fullName: data.fullName || null
                    });
                }
            } catch (err) {
                console.log("No session");
                setUser(null);
                setAccessToken(null);
                authStore.clear();
            } finally {
                setLoading(false);
            }
        }
        init();
    }, []);

    function setToken(t) {
        setAccessToken(t);
        authStore.setToken(t);
    }

    function setUserData(userData) {
        setUser(userData);
        authStore.setUserData(userData);
    }

    async function logout() {
        try {
            await logoutApi();
        } catch (err) {
            console.log("Logout API call failed");
        } finally {
            setUser(null);
            setAccessToken(null);
            authStore.clear();
        }
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                setUserData,
                accessToken,
                setAccessToken,
                setToken,
                logout,
                loading
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}