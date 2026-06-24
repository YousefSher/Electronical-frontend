import activateApi from "./adminApi";

async function safeJson(response) {
    const text = await response.text();
    try {
        return text ? JSON.parse(text) : {};
    } catch {
        return { success: response.ok, message: text };
    }
}

export async function getPendingRequestById(requestId) {
    const response = await activateApi.getPendingStoreOwnerRequestByIdApi(requestId);
    const data = await safeJson(response);
    if (!response.ok || data.success === false) {
        const message = data.message || data.errors?.[0]?.message || "Failed to find store owner request";
        throw new Error(`${response.status}: ${message}`);
    }
    return data;
}

export async function getPendingRequest(page = 1, pageSize = 10) {
    console.log(process.env.REACT_APP_API_URL);
    const response = await activateApi.getPendingStoreOwnerRequestsApi(page, pageSize);
    const data = await safeJson(response);
    if (!response.ok || data.success === false) {
        const message = data.message || data.errors?.[0]?.message || "Failed to find store owner requests";
        throw new Error(`${response.status}: ${message}`);
    }
    return data;
}

export async function requestAcceptance(user, isAccepted) {
    let response;
    if (isAccepted === true) {
        response = await activateApi.acceptStoreOwnerRequestApi(user.id);
    } else if (isAccepted === false) {
        response = await activateApi.rejectStoreOwnerRequestApi(user.id);
    }
    const data = await safeJson(response);
    if (!response.ok || data.success === false) {
        const message = data.message || data.errors?.[0]?.message || "Failed to process store owner request";
        throw new Error(`${response.status}: ${message}`);
    }
    return data;
}

export async function assignAdminRole(userId) {
    const response = await activateApi.assignAdminRoleApi(userId);
    const data = await safeJson(response);
    if (!response.ok || data.success === false) {
        const message = data.message || data.errors?.[0]?.message || "Failed to assign admin role";
        throw new Error(`${response.status}: ${message}`);
    }
    return data;
}

export async function removeAdminRole(userId) {
    const response = await activateApi.removeAdminRoleApi(userId);
    const data = await safeJson(response);
    if (!response.ok || data.success === false) {
        const message = data.message || data.errors?.[0]?.message || "Failed to remove admin role";
        throw new Error(`${response.status}: ${message}`);
    }
    return data;
}

export async function getUserProfile(userId) {
    const response = await activateApi.getUserProfileApi(userId);
    const data = await safeJson(response);
    if (!response.ok || data.success === false) {
        const message = data.message || data.errors?.[0]?.message || "Failed to find user profile";
        throw new Error(`${response.status}: ${message}`);
    }
    return data;
}

export async function getUsers(role = null, page = 1, pageSize = 10, searchTerm = null) {
    const response = await activateApi.getUsersApi(role, page, pageSize, searchTerm);
    const data = await safeJson(response);
    if (!response.ok || data.success === false) {
        const message = data.message || data.errors?.[0]?.message || "Failed to find users";
        throw new Error(`${response.status}: ${message}`);
    }
    return data;
}
export async function AddCategories(categoryList) {
    const response = await activateApi.addCategoriesApi(categoryList);
    const data = await safeJson(response);
    if (!response.ok || data.success === false) {
        const message = data.message || data.errors?.[0]?.message || "Failed to find users";
        throw new Error(`${response.status}: ${message}`);
    }
    return data;
}