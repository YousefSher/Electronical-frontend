import { authFetch } from "../../../setup/fetch.js";
import { handleApiResponse, safeJson } from "../../../setup/api-helpers.js";

const API_URL = process.env.REACT_APP_API_URL + "/api/orders";

export async function getMyOrders() {
    const res = await authFetch(`${API_URL}/my-orders`, { method: "GET" });
    const data = await handleApiResponse(res, "Failed to get orders");
    return Array.isArray(data) ? data : data?.$values || data?.value || [];
}

export async function getOrderById(orderId) {
    const res = await authFetch(`${API_URL}/${orderId}`, { method: "GET" });
    return await handleApiResponse(res, "Failed to get order");
}

export async function cancelOrder(orderId) {
    const res = await authFetch(`${API_URL}/${orderId}/cancel`, { method: "PATCH" });
    return await handleApiResponse(res, "Failed to cancel order");
}

export async function getStoreOrders() {
    const res = await authFetch(`${API_URL}/store-orders`, { method: "GET" });
    const data = await handleApiResponse(res, "Failed to get store orders");
    return Array.isArray(data) ? data : data?.$values || data?.value || [];
}

export async function acceptOrder(orderId, request) {
    const res = await authFetch(`${API_URL}/${orderId}/accept`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request)
    });
    console.log("Accept order response status:", res.status);
    const data = await safeJson(res);
    console.log("Accept order response data (full):", JSON.stringify(data, null, 2));
    
    if (!res.ok) {
        // We'll manually extract to keep our logs, but use our helper
        const message = data?.errors?.[0]?.description || 
            data?.errors?.[0] || 
            data?.message || 
            data?.title || 
            data?.detail || 
            (Array.isArray(data) && data[0]?.description ? data[0].description : 
             Array.isArray(data) && data.length > 0 ? JSON.stringify(data[0]) : 
             typeof data === "string" ? data : JSON.stringify(data)) || 
            "Failed to accept order";
        
        console.log("Extracted error message:", message);
        const error = new Error(message);
        error.status = res.status;
        error.data = data;
        throw error;
    }
    return data;
}

export async function rejectOrder(orderId) {
    const res = await authFetch(`${API_URL}/${orderId}/reject`, { method: "PATCH" });
    return await handleApiResponse(res, "Failed to reject order");
}

export async function completeOrder(orderId) {
    const res = await authFetch(`${API_URL}/${orderId}/complete`, { method: "PATCH" });
    return await handleApiResponse(res, "Failed to complete order");
}

export async function confirmOrder(orderId) {
    const res = await authFetch(`${API_URL}/${orderId}/confirm`, { method: "PATCH" });
    const data = await safeJson(res);
    console.log("Confirm order response status:", res.status);
    console.log("Confirm order response data:", data);
    
    if (!res.ok) {
        // We'll manually extract to keep our logs
        const message = data?.errors?.[0]?.description || 
            data?.errors?.[0] || 
            data?.message || 
            data?.title || 
            data?.detail || 
            (Array.isArray(data) && data[0]?.description ? data[0].description : 
             Array.isArray(data) && data.length > 0 ? JSON.stringify(data[0]) : 
             typeof data === "string" ? data : JSON.stringify(data)) || 
            "Failed to confirm order";
        
        console.log("Extracted error message:", message);
        const error = new Error(message);
        error.status = res.status;
        error.data = data;
        throw error;
    }
    return data;
}

