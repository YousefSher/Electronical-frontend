import { askChatbotApi, getChatHistoryApi } from "./chatbotApi.js";

export async function askChatbot(prompt, isNewChat) {
    try {
        const response = await askChatbotApi(prompt, isNewChat);
        const data = await response.json();

        if (!response.ok) {
            const error = new Error(data.message || "Failed to communicate with Chatbot");
            error.status = response.status;
            throw error;
        }

        return data;
    } catch (error) {
        console.error("Chatbot Service Error:", error);
        throw error;
    }
}
export async function getChatHistory() {
    try {
        const response = await getChatHistoryApi();

        if (!response.ok) {
            if (response.status === 404) return null;
            const data = await response.json().catch(() => ({}));
            const error = new Error(data.message || "Failed to fetch chat history");
            error.status = response.status;
            throw error;
        }
        const data = await response.json();
        return data.data || data;
    } catch (error) {
        console.error("Chatbot History Service Error:", error);
        return null;
    }
}
