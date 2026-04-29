import { fetchNoAuth,authFetch } from "../../../setup/fetch";
const API_URL = process.env.REACT_APP_API_URL + "/admin";
export async function getPendingStoreOwnerRequestsApi(page = 1, pageSize = 10){
    return authFetch(
        `${API_URL}/users/profile?&page=${page}&pageSize=${pageSize}`,
        {
            method: "GET"
        }
    );
}
export async function getPendingStoreOwnerRequestByIdApi(requestId){
    return authFetch(`${API_URL}/pending-store-owner-requests/${requestId}`, {
        method: "GET"
    });
}
export async function acceptStoreOwnerRequestApi(requestId){
    return authFetch(`${API_URL}/pending-store-owner-requests/${requestId}/accept`, {
        method: "PUT"
    });
}
export async function rejectStoreOwnerRequestApi(requestId){
    return authFetch(`${API_URL}/pending-store-owner-requests/${requestId}/reject`, {
        method: "PUT"
    });
}
export async function assignAdminRoleApi(userId){
    return authFetch(`${API_URL}/users/${userId}/assign-admin-role`, {
        method: "POST"
    });
}
export async function removeAdminRoleApi(userId){
    return authFetch(`${API_URL}/users/${userId}/remove-admin-role`, {
        method: "DELETE"
    });
}
export async function getUserProfileApi(userId){
    return authFetch(`${API_URL}/users/${userId}/profile`, {
        method: "GET"
    });
}
export async function getUsersApi(role = null, page = 1, pageSize = 10, searchTerm = null){
    return authFetch(
    `${API_URL}/users/profile?role=${role ?? ""}&page=${page}&pageSize=${pageSize}&searchTerm=${searchTerm ?? ""}`,
    {
        method: "GET"
    }
    );
}
const activateApi = {
    acceptStoreOwnerRequestApi,
    assignAdminRoleApi,
    getPendingStoreOwnerRequestByIdApi,
    getPendingStoreOwnerRequestsApi,
    getUserProfileApi,
    getUsersApi,
    rejectStoreOwnerRequestApi,
    removeAdminRoleApi
};

export default activateApi;