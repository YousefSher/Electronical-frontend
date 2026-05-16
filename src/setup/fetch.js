import { authStore } from "./app-context-manager/authStore.js";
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
    if (response.status ===403) {
        const refreshRes = await fetch(`${process.env.REACT_APP_API_URL}/api/auth/refresh-token`, {
            method: "POST",
            credentials: "include"
        });
        if (!refreshRes.ok) {
            authStore.clear();
            throw new Error("Session expired");
        }
        const data = await refreshRes.json();
        const newToken = data.jwt || data.JWT;
        if (!newToken) {
            authStore.clear();
            throw new Error("Invalid refresh response");
        }
        authStore.setToken(newToken);
        window.dispatchEvent(new Event("authChanged"));
        response = await fetch(url, {
            ...options,
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${newToken}`,
                ...options.headers
            }
        });
    }
    return response;
}