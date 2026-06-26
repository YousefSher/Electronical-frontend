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
async function safeJson(response) {
    try {
        const text = await response.text();
        if (!text) return {};
        try {
            return JSON.parse(text);
        } catch {
            return { message: text };
        }
    } catch {
        return {};
    }
}
export async function handleResult(res, fallback = "Request failed") {
    const data = await safeJson(res);
    if (!res.ok || data.isSuccess === false) {
        const message = data.errors?.[0]?.description || data.message || fallback;
        const error = new Error(message);
        error.status = res.status || 500;
        throw error;
    }
    return data.value ?? data;
}
export async function authFetch(url, options = {}) {
    const token = authStore.getToken();
    const isFormData = options.body instanceof FormData;
    let response = await fetch(url, {
        ...options,
        credentials: "include",
        headers: {
            ...(!isFormData && !options.headers?.["Content-Type"] ? { "Content-Type": "application/json" } : {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers
        }
    });

    // Handle token expiration (401 or 403)
    if (response.status === 401 || response.status === 403) {
        // Check if this is a business logic restriction (not auth failure)
        // by reading the error message from the response
        try {
            const errorText = await response.text();
            const errorData = JSON.parse(errorText);
            const errorMessage = errorData.message || errorData.Message || "";

            // If the error message indicates a business logic restriction (not auth issue),
            // don't try to refresh token - just return the error response
            const businessLogicErrors = [
                "cannot message",
                "not allowed",
                "permission denied",
                "restricted",
                "order",
                "30 days"
            ];

            const isBusinessLogicError = businessLogicErrors.some(keyword =>
                errorMessage.toLowerCase().includes(keyword)
            );

            if (isBusinessLogicError) {
                // Return the original response with the error message
                return response;
            }
        } catch (e) {
            // If we can't parse the error, proceed with token refresh
            console.log("Could not parse error response, proceeding with token refresh");
        }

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
                        ...(!isFormData && !options.headers?.["Content-Type"] ? { "Content-Type": "application/json" } : {}),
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
                    ...(!isFormData && !options.headers?.["Content-Type"] ? { "Content-Type": "application/json" } : {}),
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