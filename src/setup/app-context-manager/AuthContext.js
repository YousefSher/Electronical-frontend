import { createContext, useContext, useState, useEffect, useRef } from "react";
import { jwtDecode } from "jwt-decode";
import * as signalR from "@microsoft/signalr";

import { authStore } from "./authStore";
import { refreshAccessTokenApi, logoutApi } from "../auth/authAPI.js";
import { signalRService } from "../../services/signalrService.js";
const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [accessToken, setAccessToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const initialized = useRef(false);
    const signalRInitialized = useRef(false);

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
                        fullName: data.fullName || null,
                        storeId: decoded.storeId || data.storeId || null
                    });
                } else {
                    console.log("No token in refresh response, user not logged in");
                    setUser(null);
                    setAccessToken(null);
                    authStore.clear();
                }
            } catch (err) {
                console.log("Auth initialization failed:", err.message);
                // If it's a network error (no status code), the server might just be restarting.
                // Don't log the user out, just fail gracefully and let them retry later.
                if (err.status === 401 || err.status === 403 || err.status === 400 || err.message.includes("Invalid")) {
                    console.log("Clearing auth store due to invalid session");
                    setUser(null);
                    setAccessToken(null);
                    authStore.clear();
                }
            } finally {
                setLoading(false);
            }
        }
        init();
    }, []);
    useEffect(() => {
        if (!accessToken) return;

        let mounted = true;

        async function initSignalR() {
            try {
                if (signalRService.getConnectionState() !== signalR.HubConnectionState.Disconnected) {
                    console.log("Stopping existing SignalR connection before reinitializing");
                    await signalRService.stopConnection();
                }
                
                await signalRService.startConnection();
                signalRInitialized.current = true;
                console.log("SignalR initialized globally");
                const handleMessage = (data) => {
                    if (!mounted) return;

                    console.log("Global SignalR message received:", data);

                    const senderName = data.senderName || data.SenderName || "Unknown";
                    const messageText = data.message || data.Message || "";
                    if ("Notification" in window) {
                        if (Notification.permission === "granted") {
                            console.log("Showing browser notification");
                            new Notification("New Message", {
                                body: `${senderName}: ${messageText}`,
                                icon: "/logo.png",
                            });
                        } else if (Notification.permission === "default") {
                            console.log("Requesting notification permission");
                            Notification.requestPermission().then(permission => {
                                if (permission === "granted") {
                                    new Notification("New Message", {
                                        body: `${senderName}: ${messageText}`,
                                        icon: "/logo.png",
                                    });
                                }
                            });
                        } else {
                            console.log("Notification permission denied");
                        }
                    } else {
                        console.log("Notifications not supported");
                        alert(`New message from ${senderName}: ${messageText}`);
                    }
                };

                const handleNotification = (data) => {
                    if (!mounted) return;

                    console.log("Global SignalR notification received:", data);

                    const title = data.title || data.Title || "New Notification";
                    const message = data.message || data.Message || "";
                    if ("Notification" in window) {
                        if (Notification.permission === "granted") {
                            console.log("Showing browser notification");
                            new Notification(title, {
                                body: message,
                                icon: "/logo.png",
                            });
                        } else if (Notification.permission === "default") {
                            console.log("Requesting notification permission");
                            Notification.requestPermission().then(permission => {
                                if (permission === "granted") {
                                    new Notification(title, {
                                        body: message,
                                        icon: "/logo.png",
                                    });
                                }
                            });
                        } else {
                            console.log("Notification permission denied");
                        }
                    } else {
                        console.log("Notifications not supported");
                        alert(`${title}: ${message}`);
                    }
                };

                signalRService.onMessage(handleMessage);
                signalRService.onNotification(handleNotification);

                return () => {
                    mounted = false;
                    signalRService.removeMessageCallback(handleMessage);
                    signalRService.removeNotificationCallback(handleNotification);
                };
            } catch (err) {
                console.error("Failed to initialize SignalR globally:", err);
            }
        }

        initSignalR();

        return () => {
        };
    }, [accessToken]);

    function setToken(t) {
        setAccessToken(t);
        authStore.setToken(t);
    }

    function setUserData(userData) {
        let normalizedUserData = userData;
        if (userData) {
            const rolesRaw = userData.roles || userData.role;
            const roles = Array.isArray(rolesRaw) 
                ? rolesRaw 
                : (rolesRaw ? [rolesRaw] : []);
            
            const normalizedRole = roles.includes("SuperAdmin") ? "SuperAdmin" 
                : roles.includes("Admin") ? "Admin" 
                : roles.includes("StoreOwner") ? "StoreOwner" 
                : roles.includes("Customer") ? "Customer" 
                : (roles[0] || null);

            normalizedUserData = {
                ...userData,
                role: normalizedRole,
                roles: roles
            };
        }
        setUser(normalizedUserData);
        authStore.setUserData(normalizedUserData);
    }

    async function logout() {
        try {
            console.log("Attempting logout...");
            await logoutApi();
            console.log("Logout API successful");
        } catch (err) {
            console.log("Logout API call failed:", err);
        } finally {
            console.log("Clearing auth state and redirecting...");
            setUser(null);
            setAccessToken(null);
            authStore.clear();
            signalRInitialized.current = false;
            signalRService.stopConnection();
            window.location.href = "/login";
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