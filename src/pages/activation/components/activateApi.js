import { fetchNoAuth } from "../../../setup/fetch";
export async function activateApi(userId, activationToken){
    return fetchNoAuth(`${API_URL}/activate?userId=${userId}&activationToken=${activationToken}`, {
        method: "POST"
    });
}