import { authFetch } from "../../../setup/fetch.js";

async function handleApiError(response, defaultMessage) {
    let errorMessage = defaultMessage;
    try {
        const text = await response.text();
        console.log("Raw error response:", text);
        if (!text) return errorMessage;

        const errorData = JSON.parse(text);
        console.log("Parsed error data:", errorData);

        // Handle array of errors: [{"description":"...","type":0}]
        if (Array.isArray(errorData) && errorData.length > 0 && errorData[0].description) {
            errorMessage = errorData.map(e => e.description).join(", ");
        }
        // Handle {"message": "..."} or {"error": "..."}
        else if (errorData.message) {
            errorMessage = errorData.message;
        } else if (errorData.error) {
            errorMessage = errorData.error;
        } else if (errorData.title) {
            errorMessage = errorData.title;
        }
        // Handle validation errors: {"errors": {"Field": ["Msg"]}}
        else if (errorData.errors && typeof errorData.errors === "object") {
            const msgs = [];
            for (const key in errorData.errors) {
                if (Array.isArray(errorData.errors[key])) {
                    msgs.push(...errorData.errors[key]);
                }
            }
            if (msgs.length > 0) errorMessage = msgs.join(", ");
        }
        // Handle validation errors directly in root: {"FieldName": ["Msg"]}
        else if (typeof errorData === "object" && !Array.isArray(errorData)) {
            const msgs = [];
            for (const key in errorData) {
                if (Array.isArray(errorData[key]) && errorData[key].length > 0) {
                    msgs.push(`${key}: ${errorData[key].join(", ")}`);
                }
            }
            if (msgs.length > 0) errorMessage = msgs.join("; ");
        }
        // Fallback: try to stringify the whole error
        else {
            errorMessage = JSON.stringify(errorData);
        }
    } catch (e) {
        console.error("Failed to parse error:", e);
        errorMessage = response.statusText || defaultMessage;
    }
    console.log("Final error message:", errorMessage);
    return errorMessage;
}

export async function getMyOrders(state = null) {
    const queryParams = new URLSearchParams();
    if (state) queryParams.append("state", state);
    
    const response = await authFetch(
        `${process.env.REACT_APP_API_URL}/api/marketplace/orders/my-orders?${queryParams.toString()}`,
        {
            method: "GET",
        }
    );
    
    if (!response.ok) {
        const errorMessage = await handleApiError(response, "Failed to fetch orders");
        throw new Error(errorMessage);
    }
    
    const data = await response.json();
    return data.data || data;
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
    
    if (!response.ok) {
        const errorMessage = await handleApiError(response, "Failed to fetch store orders");
        throw new Error(errorMessage);
    }
    
    const data = await response.json();
    return data.data || data;
}

export async function getOrderById(orderId) {
    const response = await authFetch(
        `${process.env.REACT_APP_API_URL}/api/marketplace/orders/${orderId}`,
        {
            method: "GET",
        }
    );
    
    if (!response.ok) {
        const errorMessage = await handleApiError(response, "Order not found");
        throw new Error(errorMessage);
    }
    
    const data = await response.json();
    return data.data || data;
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
    
    if (!response.ok) {
        const errorMessage = await handleApiError(response, "Failed to confirm order");
        throw new Error(errorMessage);
    }
    
    const result = await response.json();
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
    
    if (!response.ok) {
        const errorMessage = await handleApiError(response, "Failed to submit store owner info");
        throw new Error(errorMessage);
    }
    
    const result = await response.json();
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
    
    if (!response.ok) {
        const errorMessage = await handleApiError(response, "Failed to confirm order");
        throw new Error(errorMessage);
    }
    
    const result = await response.json();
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
    
    if (!response.ok) {
        const errorMessage = await handleApiError(response, "Failed to approve inspection");
        throw new Error(errorMessage);
    }
    
    const result = await response.json();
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
    
    if (!response.ok) {
        const errorMessage = await handleApiError(response, "Failed to reject inspection");
        throw new Error(errorMessage);
    }
    
    const result = await response.json();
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
    
    if (!response.ok) {
        let errorMessage = "Failed to cancel order";
        try {
            const error = await response.json();
            errorMessage = error.message || errorMessage;
        } catch (e) {
            errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
    }
    
    const result = await response.json();
    return result.data || result;
}

export async function getStoreLocations(storeId) {
    const response = await authFetch(
        `${process.env.REACT_APP_API_URL}/api/StoreBrowse/storelocations/${storeId}`,
        {
            method: "GET",
        }
    );
    if (!response.ok) {
        throw new Error("Failed to fetch store locations");
    }
    const data = await response.json();
    return data.data || data;
}
