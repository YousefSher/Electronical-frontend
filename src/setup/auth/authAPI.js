import {authStore} from "../../setup/app-context-manager/authStore.js";
const API_URL = process.env.REACT_APP_API_URL+"/api/auth";

export async function loginApi(userIdentifier , password) {
    const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ userIdentifier, password })
    });
    const data = await res.json();
        console.log("setting:", document.cookie);
    if (!res.ok) {
        const error = new Error(data.message||"Login failed.");
        error.status = res.status;
        throw error;
    }
    return data;
}

export async function registerApi(params) {
    const res = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
    });
    const data = await res.json();
    if (!res.ok) {
        const error = new Error(data.message||`Registration failed.`);
        error.status = res.status;
        throw error;
    }
    return data;
}
export async function StoreOwnerApplicationApi(params) {
    const res = await fetch(`${API_URL}/register/store-owner`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
    });
    const data = await res.json();
    if (!res.ok) {
        const error = new Error(data.message||`Form failed.`);
        error.status = res.status;
        throw error;
    }
    return data;
}

export async function refreshAccessTokenApi() {
    const refreshRes = await fetch("/api/auth/refresh-token", {
        method: "POST",
        credentials: "include"
    });
    const text = await refreshRes.text(); 
    let data;
    try {
        data = JSON.parse(text);
    } catch {
        throw new Error("Invalid JSON from server");
    }
    if (!refreshRes.ok) {
        authStore.clear();
        const error = new Error(data?.message || "Error refreshing token");
        error.status = refreshRes.status;
        throw error;
    }
    return data;
}

export async function resetPasswordApi(params) {
    const res = await fetch(`${API_URL}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
    });
    const data = await res.json();
    if (!res.ok) {
        const error = new Error(data.message||`Reset password failed.`);
        error.status = res.status;
        throw error;
    }
    return data;
}
export async function forgotPasswordApi(params) {
    const res = await fetch(`${API_URL}/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
    });
    const data = await res.json();
    if (!res.ok) {
        const error = new Error(data.message||`Forgot password failed.`);
        error.status = res.status;
        throw error;
    }
    return data;
}
export async function logoutApi() {
    await fetch(`${API_URL}/logout`, {
        method: "DELETE",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
    });
}
