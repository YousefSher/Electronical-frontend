import { authFetch,fetchNoAuth } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL+"/api/messaging";

export async function SendMessageApi(ReceiverUserId, message) {
    return authFetch(`${API_URL}/send`, {
        method: "POST",
        body: JSON.stringify({ ReceiverUserId, message })
    });
}

export async function GetConversationApi(params) {
    const query = new URLSearchParams(params);
    return authFetch(`${API_URL}/conversation?${query}`, {
        method: "GET"
    });
}
export async function MarkAsReadApi(OtherUserId) {
    return authFetch(`${API_URL}/read`, {
        method: "PUT"
    });
}
export async function AskBotApi(Prompt,IsNewChat) {
    return authFetch(`${API_URL}/ask`, {
        method: "POST",
        body: JSON.stringify({ Prompt, IsNewChat })
    });
}
