import { authStore } from "./app-context-manager/authStore.js";
import { refreshAccessTokenApi } from "./auth/authAPI.js";
import { safeJson, extractErrorMessage } from "./api-helpers.js";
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
export async function handleResult(res, fallback = "Request failed") {
    const data = await safeJson(res);
    if (!res.ok || data.isSuccess === false) {
        const message = extractErrorMessage(data, fallback);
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
    if (response.status === 401 || response.status === 403) {
        let errorMessage = "";
        try {
            const clonedResponse = response.clone();
            const errorText = await clonedResponse.text();
            const errorData = JSON.parse(errorText);
            errorMessage = errorData.message || errorData.Message || "";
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
                return response;
            }
        } catch (e) {
            console.log("Could not parse error response, proceeding with token refresh");
        }

        if (isRefreshing) {
            while (isRefreshing) {
                await new Promise(resolve => setTimeout(resolve, 100));
            }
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
            const data = await refreshAccessTokenApi();
            const newToken = data.jwt || data.JWT;
            if (!newToken) {
                console.error("No token in refresh response");
                authStore.clear();
                window.location.href = "/login";
                throw new Error("Invalid refresh response");
            }
            authStore.setToken(newToken);
            window.dispatchEvent(new Event("authChanged"));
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
            if (refreshError.status === 401 || refreshError.status === 403 || refreshError.status === 400 || refreshError.message?.includes("Invalid")) {
                authStore.clear();
                window.location.href = "/login";
            }
            throw refreshError;
        } finally {
            isRefreshing = false;
        }
    }
    return response;
}