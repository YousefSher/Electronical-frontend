import { fetchNoAuth } from "../../../setup/fetch";
const API_URL = process.env.REACT_APP_API_URL+"/api/auth";
export async function activateApi(userId, activationToken) {
    return fetchNoAuth(
        `${API_URL}/activate?userId=${encodeURIComponent(userId)}&activationToken=${encodeURIComponent(activationToken)}`,
        {
            method: "POST"
        }
    );
}