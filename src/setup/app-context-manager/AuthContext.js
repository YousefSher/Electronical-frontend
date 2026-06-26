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
                console.log("Auth initialization failed (no active session):", err.message);
                // This is normal if user is not logged in - just clear state
                setUser(null);
                setAccessToken(null);
                authStore.clear();
            } finally {
                setLoading(false);
            }
        }
        init();
    }, []); // Run once on mount

    // Initialize SignalR when user is authenticated
    useEffect(() => {
        if (!accessToken) return;

        let mounted = true;

        async function initSignalR() {
            try {
                // Stop any existing connection first
                if (signalRService.getConnectionState() !== signalR.HubConnectionState.Disconnected) {
                    console.log("Stopping existing SignalR connection before reinitializing");
                    await signalRService.stopConnection();
                }
                
                await signalRService.startConnection();
                signalRInitialized.current = true;
                console.log("SignalR initialized globally");

                // Register global notification handlers
                const handleMessage = (data) => {
                    if (!mounted) return;

                    console.log("Global SignalR message received:", data);

                    const senderName = data.senderName || data.SenderName || "Unknown";
                    const messageText = data.message || data.Message || "";

                    // Show browser notification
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

                    // Show browser notification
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
            // Don't stop connection on unmount - keep it alive
        };
    }, [accessToken]);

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