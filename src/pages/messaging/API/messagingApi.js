import { authFetch } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL + "/api/messaging";

// Conversation list (was mistakenly in inbox folder — now lives here)
export async function GetConversationListApi() {
    return authFetch(`${API_URL}/inbox`, { method: "GET" });
}

export async function GetNotificationsApi(params) {
    const query = new URLSearchParams(params);
    return authFetch(`${API_URL}/notifications?${query}`, { method: "GET" });
}

// Fix: backend expects "receiverUserId" and "messageText", not "message"
export async function SendMessageApi(receiverUserId, messageText) {
    return authFetch(`${API_URL}/send`, {
        method: "POST",
        body: JSON.stringify({ receiverUserId, messageText }),
    });
}

export async function GetConversationApi(params) {
    const query = new URLSearchParams(params);
    return authFetch(`${API_URL}/conversation?${query}`, { method: "GET" });
}

// Fix: PUT /read needs body with OtherUserId
export async function MarkAsReadApi(otherUserId) {
    return authFetch(`${API_URL}/read`, {
        method: "PUT",
        body: JSON.stringify({ otherUserId }),
    });
}

export async function MarkNotificationAsReadApi(notificationId) {
    return authFetch(`${API_URL}/notifications/read`, {
        method: "PUT",
        body: JSON.stringify({ notificationId }),
    });
}
