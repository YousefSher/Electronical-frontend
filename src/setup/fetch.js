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
    if (response.status === 401) {
        const refreshRes = await fetch("/auth/refresh-token", {
            method: "POST",
            credentials: "include"
        });
        if (!refreshRes.ok) {
            authStore.clear();
            throw new Error("Session expired");
        }
        const data = await refreshRes.json();
        authStore.setToken(data.JWT);
        response = await fetch(url, {
            ...options,
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${data.JWT}`,
                ...options.headers
            }
        });
    }
    return response;
}