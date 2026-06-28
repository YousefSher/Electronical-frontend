import { fetchNoAuth } from "../../../setup/fetch";
const API_URL = process.env.REACT_APP_API_URL+"/api/auth";
export async function storeOwnerApplicationApi(params) {
    const res = await fetchNoAuth(`${API_URL}/register/store-owner`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
    });
    const data = await res.json();
    if (!res.ok) {
        const error = new Error(JSON.stringify(data));
        error.status = res.status;
        throw error;
    }
    return data;
}