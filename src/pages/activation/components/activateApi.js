import { fetchNoAuth } from "../../../setup/fetch";
export async function activate(userId, activationToken){
    return fetchNoAuth(`${API_URL}/activate`, {
        method: "POST"
    });
}