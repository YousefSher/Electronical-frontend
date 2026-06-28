import { authFetch } from "../../../setup/fetch.js";
import { handleApiResponse } from "../../../setup/api-helpers.js";

export async function getMyOrders(state = null) {
    const queryParams = new URLSearchParams();
    if (state) queryParams.append("state", state);
    
    const response = await authFetch(
        `${process.env.REACT_APP_API_URL}/api/marketplace/orders/my-orders?${queryParams.toString()}`,
        {
            method: "GET",
        }
    );
    
    let data = await handleApiResponse(response, "Failed to fetch orders");
    data = data?.data || data;
    if (Array.isArray(data)) return data;
    return data?.$values || data?.items || data?.orders || [];
}

export async function getStoreOrders(state = null) {
    const queryParams = new URLSearchParams();
    if (state) queryParams.append("state", state);
    
    const response = await authFetch(
        `${process.env.REACT_APP_API_URL}/api/marketplace/orders/store-orders?${queryParams.toString()}`,
        {
            method: "GET",
        }
    );
    
    let data = await handleApiResponse(response, "Failed to fetch store orders");
    data = data?.data || data;
    if (Array.isArray(data)) return data;
    return data?.$values || data?.items || data?.orders || [];
}

export async function getOrderById(orderId) {
    const response = await authFetch(
        `${process.env.REACT_APP_API_URL}/api/marketplace/orders/${orderId}`,
        {
            method: "GET",
        }
    );
    
    const data = await handleApiResponse(response, "Order not found");
    return data?.data || data;
}

export async function customerConfirmOrder(orderId, data) {
    // Remove address fields before sending to backend (only send coordinates)
    const { pickupAddress, ...dataToSend } = data;
    console.log("Sending customer confirm data:", dataToSend);
    console.log("Full request body:", JSON.stringify(dataToSend, null, 2));
    const response = await authFetch(
        `${process.env.REACT_APP_API_URL}/api/marketplace/orders/${orderId}/customer-confirm`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(dataToSend),
        }
    );
    
    console.log("Response status:", response.status);
    
    const result = await handleApiResponse(response, "Failed to confirm order");
    return result.data || result;
}

export async function storeOwnerSubmitInfo(orderId, data) {
    // Remove address fields before sending to backend (only send coordinates)
    const { dropoffAddress, ...dataToSend } = data;
    console.log("Sending store owner data:", dataToSend);
    const response = await authFetch(
        `${process.env.REACT_APP_API_URL}/api/marketplace/orders/${orderId}/store-submit-info`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(dataToSend),
        }
    );
    
    const result = await handleApiResponse(response, "Failed to submit store owner info");
    return result.data || result;
}

export async function storeOwnerConfirmOrder(orderId) {
    const response = await authFetch(
        `${process.env.REACT_APP_API_URL}/api/marketplace/orders/${orderId}/store-confirm`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
        }
    );
    
    const result = await handleApiResponse(response, "Failed to confirm order");
    return result.data || result;
}

export async function approveInspection(orderId) {
    const response = await authFetch(
        `${process.env.REACT_APP_API_URL}/api/marketplace/orders/${orderId}/inspection-approve`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
        }
    );
    
    const result = await handleApiResponse(response, "Failed to approve inspection");
    return result.data || result;
}

export async function rejectInspection(orderId, rejectionReason) {
    const response = await authFetch(
        `${process.env.REACT_APP_API_URL}/api/marketplace/orders/${orderId}/inspection-reject`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ rejectionReason }),
        }
    );
    
    const result = await handleApiResponse(response, "Failed to reject inspection");
    return result.data || result;
}

export async function cancelOrder(orderId) {
    const response = await authFetch(
        `${process.env.REACT_APP_API_URL}/api/marketplace/orders/${orderId}/cancel`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
        }
    );
    
    const result = await handleApiResponse(response, "Failed to cancel order");
    return result.data || result;
}

export async function getStoreLocations(storeId) {
    const response = await authFetch(
        `${process.env.REACT_APP_API_URL}/api/StoreBrowse/storelocations/${storeId}`,
        {
            method: "GET",
        }
    );
    const data = await handleApiResponse(response, "Failed to fetch store locations");
    return data?.data || data;
}
