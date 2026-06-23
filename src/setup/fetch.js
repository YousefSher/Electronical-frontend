import { authStore } from "./app-context-manager/authStore.js";

let isRefreshing = false;

export async function fetchNoAuth(url, options = {}) {
    let response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options?.headers
        },
        credentials: "include"
    });
    return response;
}

export async function authFetch(url, options = {}) {
    const token = authStore.getToken();
    let response = await fetch(url, {
        ...options,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers
        }
    });

    // Handle token expiration (401 or 403)
    if (response.status === 401 || response.status === 403) {
        // Prevent multiple simultaneous refresh attempts
        if (isRefreshing) {
            // Wait for the current refresh to complete
            await new Promise(resolve => setTimeout(resolve, 100));
            // Retry with the new token (should be set by the other refresh attempt)
            const newToken = authStore.getToken();
            if (newToken) {
                return await fetch(url, {
                    ...options,
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${newToken}`,
                        ...options.headers
                    }
                });
            }
        }

        isRefreshing = true;
        try {
            const refreshRes = await fetch(`${process.env.REACT_APP_API_URL}/api/auth/refresh-token`, {
                method: "POST",
                credentials: "include"
            });

            if (!refreshRes.ok) {
                console.error("Refresh token failed:", refreshRes.status);
                authStore.clear();
                window.location.href = "/login";
                throw new Error("Session expired");
            }

            const data = await refreshRes.json();
            const newToken = data.jwt || data.JWT;

            if (!newToken) {
                console.error("No token in refresh response");
                authStore.clear();
                window.location.href = "/login";
                throw new Error("Invalid refresh response");
            }

            authStore.setToken(newToken);
            window.dispatchEvent(new Event("authChanged"));

            // Retry the original request with new token
            response = await fetch(url, {
                ...options,
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${newToken}`,
                    ...options.headers
                }
            });
        } catch (refreshError) {
            console.error("Refresh token error:", refreshError);
            authStore.clear();
            window.location.href = "/login";
            throw refreshError;
        } finally {
            isRefreshing = false;
        }
    }
    return response;
}