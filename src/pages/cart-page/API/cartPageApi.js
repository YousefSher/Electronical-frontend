import { authFetch,fetchNoAuth } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL+"/api/cart";

export async function GetCartApi(params) {
    const query = new URLSearchParams(params);
    return authFetch(`${API_URL}`, {
        method: "GET"
    });
}

export async function UpdateItemQuantity(params) {
    const query = new URLSearchParams(params);
    return authFetch(`${API_URL}/items`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ProductId: params.productId, Quantity: params.quantity })
    });
}
export async function ClearCartApi(request) {
    return authFetch(`${API_URL}`, {
        method: "DELETE"
    });
}