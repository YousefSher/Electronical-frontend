import { fetchNoAuth,authFetch } from "../../../setup/fetch";
const API_URL = process.env.REACT_APP_API_URL + "/admin";

export async function removeAdminRoleApi(userId){
    return authFetch(`${API_URL}/users/${userId}/remove-admin-role`, {
        method: "DELETE"
    });
}
