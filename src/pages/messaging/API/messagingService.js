import { SendMessageApi, GetConversationApi, MarkAsReadApi } from "./messagingApi.js";
export async function SendMessage(receiverUserId, message) {
    try {
        const response = await SendMessageApi(receiverUserId, message);
        const data = await response.json();
        if (!response.ok || !data.success) {
            const error = new Error(data.message || "Failed to send message");
            error.status = response.status;
            throw error;
        }
        return data.data;
    } catch (err) {
        throw err;
    }
}
export async function GetConversation(otherUserId, pageSize = 20, cursorId = null, cursorDate = null) {
    try {
        const params = {
            OtherUserId: otherUserId,
            PageSize: pageSize,
            ...(cursorId && { CursorId: cursorId }),
            ...(cursorDate && { CursorDate: cursorDate.toISOString() })
        };
        
        const response = await GetConversationApi(params);
        const data = await response.json();
        
        if (!response.ok || !data.success) {
            const error = new Error(data.message || "Failed to load conversation");
            error.status = response.status;
            throw error;
        }
        return {
            messages: data.data.items || [],
            hasMore: data.data.hasMore || false,
            nextCursorId: data.data.nextCursorId || null,
            nextCursorDate: data.data.nextCursorDate || null
        };
    } catch (err) {
        throw err;
    }
}


export async function MarkAsRead(otherUserId) {
    try {
        const response = await MarkAsReadApi(otherUserId);
        const data = await response.json();
        if (!response.ok || !data.success) {
            const error = new Error(data.message || "Failed to mark as read");
            error.status = response.status;
            throw error;
        }
        return data.data;
    } catch (err) {
        throw err;
    }
}