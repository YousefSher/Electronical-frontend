import { fetchNoAuth,authFetch } from "../../../setup/fetch";
const API_URL = process.env.REACT_APP_API_URL + "/api/admin";
export async function getPendingStoreOwnerRequestsApi(page = 1, pageSize = 10) {
    console.log(process.env.REACT_APP_API_URL);
    return authFetch(
        `${API_URL}/store-owner-requests?page=${page}&pageSize=${pageSize}`,
        { method: "GET" }
    );
}
export async function getPendingStoreOwnerRequestByIdApi(requestId){
    return authFetch(`${API_URL}/store-owner-requests/${requestId}`, {
        method: "GET"
    });
}
export async function acceptStoreOwnerRequestApi(requestId){
    return authFetch(`${API_URL}/store-owner-requests/${requestId}/accept`, {
        method: "PUT"
    });
}
export async function rejectStoreOwnerRequestApi(requestId){
    return authFetch(`${API_URL}/store-owner-requests/${requestId}/reject`, {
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
export async function addCategoriesApi(categoryList){
    return authFetch(`${API_URL}/categories`, {
        method: "POST",
        body: JSON.stringify(categoryList)
    });
}
const activateApi = {
    acceptStoreOwnerRequestApi,
    assignAdminRoleApi,
    getPendingStoreOwnerRequestByIdApi,
    getPendingStoreOwnerRequestsApi,
    getUserProfileApi,
    getUsersApi,
    rejectStoreOwnerRequestApi,
    removeAdminRoleApi,
    addCategoriesApi
};

export default activateApi;