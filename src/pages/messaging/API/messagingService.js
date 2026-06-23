import {
    GetConversationListApi,
    GetNotificationsApi,
    SendMessageApi,
    GetConversationApi,
    MarkAsReadApi,
    MarkNotificationAsReadApi,
} from "./messagingApi.js";

// ─── Conversation list (inbox) ────────────────────────────────────────────────
// Backend returns the DTO directly — no { success, data } wrapper.
export async function GetConversations() {
    const response = await GetConversationListApi();
    const text = await response.text();
    let data;

    try {
        data = JSON.parse(text);
    } catch (e) {
        // If JSON parsing fails, use the text as error message
        if (!response.ok) {
            const error = new Error(text || "Failed to load conversations");
            error.status = response.status;
            throw error;
        }
        return [];
    }

    if (!response.ok) {
        const error = new Error(data.message || data.Message || text || "Failed to load conversations");
        error.status = response.status;
        throw error;
    }
    // Backend returns array directly or wrapped — handle both shapes gracefully
    return Array.isArray(data) ? data : data.data || data.items || [];
}

// ─── Notifications ────────────────────────────────────────────────────────────
export async function GetNotifications(pageSize = 20, cursorDate = null, cursorId = null) {
    const params = {
        PageSize: pageSize,
        ...(cursorDate && { CursorDate: new Date(cursorDate).toISOString() }),
        ...(cursorId && { CursorId: cursorId }),
    };
    const response = await GetNotificationsApi(params);
    const text = await response.text();
    let data;

    try {
        data = JSON.parse(text);
    } catch (e) {
        if (!response.ok) {
            const error = new Error(text || "Failed to load notifications");
            error.status = response.status;
            throw error;
        }
        return { items: [], hasMore: false, nextCursorDate: null, nextCursorId: null };
    }

    if (!response.ok) {
        const error = new Error(data.message || data.Message || text || "Failed to load notifications");
        error.status = response.status;
        throw error;
    }
    const payload = data.data ?? data;
    return {
        items: payload.items || [],
        hasMore: payload.hasMore || false,
        nextCursorDate: payload.nextCursorDate || null,
        nextCursorId: payload.nextCursorId || null,
    };
}

// ─── Send message ─────────────────────────────────────────────────────────────
export async function SendMessage(receiverUserId, messageText) {
    const response = await SendMessageApi(receiverUserId, messageText);
    const text = await response.text();
    let data;

    try {
        data = JSON.parse(text);
    } catch (e) {
        if (!response.ok) {
            const error = new Error(text || "Failed to send message");
            error.status = response.status;
            throw error;
        }
        return {};
    }

    if (!response.ok) {
        const error = new Error(data.message || data.Message || text || "Failed to send message");
        error.status = response.status;
        throw error;
    }
    return data.data ?? data;
}

// ─── Get conversation messages ────────────────────────────────────────────────
export async function GetConversation(
    otherUserId,
    pageSize = 20,
    cursorId = null,
    cursorDate = null
) {
    const params = {
        OtherUserId: otherUserId,
        PageSize: pageSize,
        ...(cursorId && { CursorId: cursorId }),
        ...(cursorDate && { CursorDate: new Date(cursorDate).toISOString() }),
    };
    const response = await GetConversationApi(params);
    const text = await response.text();
    let data;

    try {
        data = JSON.parse(text);
    } catch (e) {
        if (!response.ok) {
            const error = new Error(text || "Failed to load conversation");
            error.status = response.status;
            throw error;
        }
        return { messages: [], hasMore: false, nextCursorId: null, nextCursorDate: null };
    }

    if (!response.ok) {
        const error = new Error(data.message || data.Message || text || "Failed to load conversation");
        error.status = response.status;
        throw error;
    }
    const payload = data.data ?? data;
    return {
        messages: payload.items || [],
        hasMore: payload.hasMore || false,
        nextCursorId: payload.nextCursorId || null,
        nextCursorDate: payload.nextCursorDate || null,
    };
}

// ─── Mark as read ─────────────────────────────────────────────────────────────
export async function MarkAsRead(otherUserId) {
    const response = await MarkAsReadApi(otherUserId);
    const text = await response.text();
    let data;

    try {
        data = JSON.parse(text);
    } catch (e) {
        if (!response.ok) {
            const error = new Error(text || "Failed to mark as read");
            error.status = response.status;
            throw error;
        }
        return {};
    }

    if (!response.ok) {
        const error = new Error(data.message || data.Message || text || "Failed to mark as read");
        error.status = response.status;
        throw error;
    }
    return data.data ?? data;
}

// ─── Mark notification as read ─────────────────────────────────────────────────
export async function MarkNotificationAsRead(notificationId) {
    const response = await MarkNotificationAsReadApi(notificationId);
    const text = await response.text();
    let data;

    try {
        data = JSON.parse(text);
    } catch (e) {
        if (!response.ok) {
            const error = new Error(text || "Failed to mark notification as read");
            error.status = response.status;
            throw error;
        }
        return {};
    }

    if (!response.ok) {
        const error = new Error(data.message || data.Message || text || "Failed to mark notification as read");
        error.status = response.status;
        throw error;
    }
    return data.data ?? data;
}
