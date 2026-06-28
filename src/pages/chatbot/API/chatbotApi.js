import { authFetch } from "../../../setup/fetch.js";

const API_URL = process.env.REACT_APP_API_URL + "/api/chatbot";

export async function askChatbotApi(prompt, isNewChat) {
    return authFetch(`${API_URL}/ask`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ prompt, isNewChat })
    });
}
export async function getChatHistoryApi() {
    return authFetch(`${API_URL}/chat-history`, {
        method: "GET"
    });
}
