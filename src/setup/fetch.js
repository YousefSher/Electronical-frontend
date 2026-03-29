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
    let response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
            ...options?.headers
        },
        credentials: "include"
    });
    if (response.status === 401) {
        const refreshRes = await fetch("/auth/refresh-token", {
            method: "POST",
            credentials: "include"
        });
        if (!refreshRes.ok) {
            logout();
            throw new Error("Session expired");
        }
        const refreshData = await refreshRes.json();
        setAccessToken(refreshData.JWT);
        response = await fetch(url, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${refreshData.JWT}`,
                ...options?.headers
            },
            credentials: "include"
        });
    }

    return response;
}