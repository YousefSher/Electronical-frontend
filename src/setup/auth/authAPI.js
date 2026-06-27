import { authStore } from "../../setup/app-context-manager/authStore.js";
import { authFetch } from "../fetch.js";
const API_URL = process.env.REACT_APP_API_URL+"/api/auth";

let isRefreshing = false;
let refreshPromise = null;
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
        const error = new Error(data.message || "Login failed.");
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
        const error = new Error(data.message + data.errors?.join(", ") || `Registration failed.`);
        error.status = res.status;
        throw error;
    }
    return data;
}
export async function StoreOwnerApplicationApi(params) {
    const res = await fetch(`${API_URL}/register/store-owner`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            UserId: params.UserId,
            StoreName: params.StoreName,
            OwnerName: params.OwnerName,
            OwnerNationalID: params.OwnerNationalID,
            TRN: params.TRN,
            Specialty: params.Specialty,
            RefundPolicy: params.RefundPolicy,
            Locations: params.Locations
        }),
    });
    const data = await res.json();
    if (!res.ok) {
        const error = new Error(JSON.stringify(data));
        error.status = res.status;
        throw error;
    }
    return data;
}

export async function refreshAccessTokenApi() {
    // If already refreshing, return the existing promise
    if (isRefreshing && refreshPromise) {
        console.log("Already refreshing, waiting for existing refresh");
        return refreshPromise;
    }

    isRefreshing = true;
    refreshPromise = (async () => {
        try {
            console.log("Attempting to refresh access token...");
            const refreshRes = await fetch("/api/auth/refresh-token", {
                method: "POST",
                credentials: "include"
            });
            console.log("Refresh token response status:", refreshRes.status);
            const text = await refreshRes.text();
            console.log("Refresh token response text:", text);
            let data;
            try {
                data = JSON.parse(text);
            } catch {
                console.error("Failed to parse refresh token response as JSON");
                throw new Error("Invalid JSON from server");
            }
            if (!refreshRes.ok) {
                // Only clear auth store on 401/403 (session expired), not on 400 (no refresh token)
                if (refreshRes.status === 401 || refreshRes.status === 403) {
                    console.log("Session expired, clearing auth store");
                    authStore.clear();
                }
                const error = new Error(data?.message || "Error refreshing token");
                error.status = refreshRes.status;
                throw error;
            }
            console.log("Refresh token successful");
            return data;
        } finally {
            isRefreshing = false;
            refreshPromise = null;
        }
    })();

    return refreshPromise;
}

export async function resetPasswordApi(params) {
    const res = await fetch(`${API_URL}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
    });
    const data = await res.json();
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
        const error = new Error(data.message || `Forgot password failed.`);
        error.status = res.status;
        throw error;
    }
    return data;
}
export async function logoutApi() {
    console.log("Calling logout API...");
    const response = await authFetch(`${API_URL}/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
    });
    console.log("Logout API response status:", response.status);
    const text = await response.text();
    console.log("Logout API response:", text);
    if (!response.ok) {
        console.error("Logout API failed:", response.status, text);
    }
    return response;
}
