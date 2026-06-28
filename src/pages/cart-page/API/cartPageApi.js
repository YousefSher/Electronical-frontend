import { authFetch,fetchNoAuth } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL+"/api/cart";
const ORDERS_API_URL = process.env.REACT_APP_API_URL+"/api/orders";
export async function getCartApi() {
    return authFetch(`${API_URL}`, {
        method: "GET"
    });
}

export async function updateItemQuantityApi(productId,quantity) {
    return authFetch(`${API_URL}/items`, {
        method: "PATCH",
        body: JSON.stringify({ ProductId:productId,Quantity:quantity })
    });
}
export async function clearCartApi() {
    return authFetch(`${API_URL}`, {
        method: "DELETE"
    });
}
export async function checkoutApi(checkoutRequest) {
    return authFetch(`${ORDERS_API_URL}/checkout`, {
        method: "POST",
        body: JSON.stringify(checkoutRequest)
    });
}