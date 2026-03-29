const API_URL = `${process.env.APP_URL}/auth`;

export async function loginApi(userIdentifier , password) {
    const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ userIdentifier, password })
    });
    const data = await res.json();
    if (!res.ok) {
        throw new Error(`Login failed. Error code: ${res.status}`);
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
        throw new Error(`Registration failed. Error code: ${res.status}`);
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
        throw new Error(`Form failed. Error code: ${res.status}`);
    }
    return data;
}
export async function refreshAccessTokenApi(refreshToken) {
    const res = await fetch(`${API_URL}/refresh-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ token: refreshToken })
    });
    const data = await res.json();
    if (!res.ok) {
        throw new Error(`Error code: ${res.status}, Refresh token invalid or expired`);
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
        throw new Error(`Registration failed. Error code: ${res.status}`);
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
        throw new Error(`Forgot password failed. Error code: ${res.status}`);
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
