import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    GetConversations,
    GetConversation,
    GetNotifications,
    SendMessage,
    MarkAsRead,
    MarkNotificationAsRead,
} from "./API/messagingService.js";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import { signalRService } from "../../services/signalrService.js";
import Navbar from "../../common/Navbar/Navbar.js";
import "./messaging.style.css";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function timeAgo(dateStr) {
    if (!dateStr) return "";
    // Append 'Z' to treat the date as UTC (backend sends UTC time)
    const date = new Date(dateStr + 'Z');
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d`;
    return date.toLocaleDateString();
}

function avatarUrl(name) {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "?")}&&background=2563eb&color=fff&bold=true`;
}

// ─── Notifications panel ──────────────────────────────────────────────────────

function NotificationsPanel({ onNotificationClick }) {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(false);
    const [cursor, setCursor] = useState({ date: null, id: null });
    const [error, setError] = useState(null);

    const loadPage = useCallback(async (cursorDate = null, cursorId = null, append = false) => {
        try {
            const data = await GetNotifications(20, cursorDate, cursorId);
            setNotifications((prev) => (append ? [...prev, ...data.items] : data.items));
            setHasMore(data.hasMore);
            setCursor({ date: data.nextCursorDate, id: data.nextCursorId });
            setError(null);
        } catch (err) {
            setError(err.message || "Failed to load notifications.");
        }
    }, []);

    useEffect(() => {
        async function init() {
            setLoading(true);
            await loadPage();
            setLoading(false);
        }
        init();
    }, [loadPage]);

    async function handleLoadMore() {
        setLoadingMore(true);
        await loadPage(cursor.date, cursor.id, true);
        setLoadingMore(false);
    }

    async function handleNotificationClick(notif) {
        // Call the parent handler for navigation first
        if (onNotificationClick) {
            onNotificationClick(notif);
        }

        // Mark as read after navigation
        try {
            await MarkNotificationAsRead(notif.id);
            // Mark as read in local state instead of removing
            setNotifications((prev) =>
                prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
            );
        } catch (err) {
            console.error("Failed to mark notification as read:", err);
        }
    }

    if (loading) return <p className="msg-state-text">Loading notifications…</p>;
    if (error) return <p className="msg-state-text msg-state-error">{error}</p>;
    if (notifications.length === 0)
        return <p className="msg-state-text">No notifications yet.</p>;

    return (
        <div className="notif-list">
            {notifications.map((notif) => (
                <div
                    key={notif.id}
                    className={`notif-item ${!notif.isRead ? "notif-item--unread" : ""}`}
                    onClick={() => handleNotificationClick(notif)}
                    style={{ cursor: "pointer" }}
                >
                    <div className="notif-icon">
                        🔔
                    </div>
                    <div className="notif-body">
                        <p className="notif-title">{notif.title}</p>
                        <p className="notif-message">{notif.message}</p>
                        <span className="notif-time">{timeAgo(notif.createdDate)}</span>
                    </div>
                </div>
            ))}
            {hasMore && (
                <button
                    className="msg-load-more-btn"
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                >
                    {loadingMore ? "Loading…" : "Load more"}
                </button>
            )}
        </div>
    );
}

// ─── Conversation list (sidebar) ──────────────────────────────────────────────

function ConversationList({ conversations, selectedId, onSelect }) {
    if (conversations === null)
        return <p className="msg-state-text">Loading…</p>;
    if (conversations.length === 0)
        return <p className="msg-state-text">No conversations yet.</p>;

    return (
        <>
            {conversations.map((conv) => (
                <div
                    key={conv.id}
                    className={`conv-item ${selectedId === conv.id ? "active" : ""}`}
                    onClick={() => onSelect(conv)}
                >
                    <img
                        src={conv.avatar}
                        alt={conv.name}
                        className="conv-avatar"
                        onError={(e) => {
                            e.target.src = avatarUrl(conv.name);
                        }}
                    />
                    <div className="conv-text">
                        <p className="conv-name">
                            {conv.name}
                            {conv.unreadCount > 0 && (
                                <span className="conv-badge">{conv.unreadCount}</span>
                            )}
                        </p>
                        <p className="conv-preview">{conv.lastMessage}</p>
                    </div>
                    <span className="conv-time">{conv.lastMessageTime}</span>
                </div>
            ))}
        </>
    );
}

// ─── Notification detail view ───────────────────────────────────────────────────

function NotificationDetail({ notification }) {
    if (!notification) {
        return (
            <div className="chat-empty-state">
                <div className="chat-empty-icon">🔔</div>
                <p>Select a notification to view details</p>
            </div>
        );
    }

    return (
        <div className="notification-detail">
            <div className="notification-detail-header">
                <div className="notification-detail-icon">
                    🔔
                </div>
                <div className="notification-detail-info">
                    <h2 className="notification-detail-title">{notification.title}</h2>
                    <p className="notification-detail-time">
                        {notification.createdDate ? new Date(notification.createdDate + 'Z').toLocaleString() : ""}
                    </p>
                </div>
            </div>
            <div className="notification-detail-body">
                <p className="notification-detail-message">{notification.message}</p>
                {notification.relatedEntity && (
                    <p className="notification-detail-related">
                        Related to: {notification.relatedEntity}
                        {notification.relatedEntityID && ` (${notification.relatedEntityID})`}
                    </p>
                )}
            </div>
        </div>
    );
}

// ─── Chat panel ───────────────────────────────────────────────────────────────

function ChatPanel({ conversation, currentUserId, incomingMessage, setIncomingMessage }) {
    const [messages, setMessages] = useState([]);
    const [messageInput, setMessageInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(false);
    const [nextCursor, setNextCursor] = useState({ id: null, date: null });
    const messagesEndRef = useRef(null);
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // Handle incoming messages from SignalR
    useEffect(() => {
        if (!incomingMessage || !conversation) return;

        // Check if message already exists to prevent duplicates
        const messageExists = messages.some(msg =>
            msg.content === incomingMessage.message &&
            msg.sender === incomingMessage.senderId &&
            Math.abs(new Date(msg.timestamp + 'Z').getTime() - new Date(incomingMessage.sentDate + 'Z' || Date.now()).getTime()) < 1000
        );

        if (messageExists) return;

        const newMessage = normalizeMessages([{
            id: `temp-${Date.now()}`,
            messageText: incomingMessage.message,
            senderUserId: incomingMessage.senderId,
            senderName: incomingMessage.senderName,
            sentDate: incomingMessage.sentDate || new Date().toISOString(),
            isRead: false
        }], currentUserId)[0];

        setMessages(prev => [...prev, newMessage]);

        // Clear incomingMessage after processing to prevent duplicates on tab switch
        setIncomingMessage(null);
    }, [incomingMessage, conversation, currentUserId, messages, setIncomingMessage]);

    useEffect(() => {
        if (!conversation) return;
        setMessages([]);
        setHasMore(false);
        setNextCursor({ id: null, date: null });

        async function loadConversation() {
            setLoading(true);
            try {
                const data = await GetConversation(conversation.otherUserId);
                // Reverse messages so newest are at the bottom (like WhatsApp)
                const normalizedMessages = normalizeMessages(data.messages, currentUserId);
                setMessages(normalizedMessages.reverse());
                setHasMore(data.hasMore);
                setNextCursor({ id: data.nextCursorId, date: data.nextCursorDate });
                await MarkAsRead(conversation.otherUserId);
            } catch (err) {
                console.error("Failed to load conversation:", err);
            } finally {
                setLoading(false);
            }
        }
        loadConversation();
    }, [conversation?.otherUserId, currentUserId]);

    // Clear incomingMessage when conversation changes to prevent duplicates on tab switch
    useEffect(() => {
        if (!conversation) {
            setIncomingMessage(null);
        }
    }, [conversation, setIncomingMessage]);

    function normalizeMessages(raw, userId) {
        return (raw || []).map((msg) => {
            const senderId = msg.senderUserId || msg.SenderUserId || msg.sender;
            const isOwn = String(senderId) === String(userId);
            return {
                id: msg.id || msg.Id,
                content: msg.messageText || msg.MessageText || msg.content,
                sender: senderId,
                senderName: msg.senderName || msg.SenderName,
                timestamp: msg.sentDate || msg.SentDate || msg.timestamp,
                isOwn,
                isRead: msg.isRead || msg.IsRead,
            };
        });
    }

    async function handleLoadMore() {
        if (!conversation || !hasMore || loading) return;
        setLoading(true);
        try {
            const data = await GetConversation(
                conversation.otherUserId,
                20,
                nextCursor.id,
                nextCursor.date
            );
            // Reverse and prepend older messages (since we reversed initial messages)
            const normalizedMessages = normalizeMessages(data.messages, currentUserId);
            setMessages((prev) => [...normalizedMessages.reverse(), ...prev]);
            setHasMore(data.hasMore);
            setNextCursor({ id: data.nextCursorId, date: data.nextCursorDate });
        } catch (err) {
            console.error("Failed to load more:", err);
        } finally {
            setLoading(false);
        }
    }

    async function handleSendMessage() {
        if (!messageInput.trim() || !conversation) return;
        const tempId = `temp-${Date.now()}`;
        const optimistic = {
            id: tempId,
            content: messageInput,
            sender: currentUserId,
            timestamp: new Date().toISOString(),
            isOwn: true,
            isRead: true,
        };
        setMessages((prev) => [...prev, optimistic]);
        const text = messageInput;
        setMessageInput("");
        setLoading(true);
        try {
            const resp = await SendMessage(conversation.otherUserId, text);
            setMessages((prev) =>
                prev.map((m) =>
                    m.id === tempId
                        ? {
                              id: resp.id || resp.Id || tempId,
                              content: resp.messageText || resp.MessageText || text,
                              sender: resp.senderUserId || resp.SenderUserId || currentUserId,
                              senderName: resp.senderName || resp.SenderName,
                              timestamp: resp.sentDate || resp.SentDate || new Date().toISOString(),
                              isOwn: true,
                              isRead: resp.isRead || resp.IsRead,
                          }
                        : m
                )
            );
        } catch (err) {
            console.error("Failed to send:", err);
            setMessages((prev) => prev.filter((m) => m.id !== tempId));
            // Show error message to user
            alert(err.message || "Failed to send message");
        }
    }
    function handleKeyDown(e) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    }

    if (!conversation) {
        return (
            <div className="chat-empty-state">
                <div className="chat-empty-icon">💬</div>
                <p>Select a conversation to start messaging</p>
            </div>
        );
    }

    return (
        <>
            {/* Header */}
            <div className="chat-header">
                <div className="chat-header-left">
                    <img
                        src={conversation.avatar}
                        alt={conversation.name}
                        className="chat-header-avatar"
                        onError={(e) => {
                            e.target.src = avatarUrl(conversation.name);
                        }}
                    />
                    <div>
                        <h2 className="chat-header-name">{conversation.name}</h2>
                        {conversation.status && (
                            <p className="chat-header-status">{conversation.status}</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Messages */}
            <div className="chat-messages">
                {hasMore && (
                    <button
                        className="msg-load-more-btn"
                        onClick={handleLoadMore}
                        disabled={loading}
                    >
                        {loading ? "Loading…" : "Load older messages"}
                    </button>
                )}
                {loading && messages.length === 0 && (
                    <p className="msg-state-text">Loading messages…</p>
                )}
                {!loading && messages.length === 0 && (
                    <p className="msg-state-text">No messages yet. Say hello! 👋</p>
                )}
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={`chat-message ${msg.isOwn ? "own" : "other"}`}
                    >
                        {!msg.isOwn && (
                            <img
                                src={conversation.avatar}
                                alt="avatar"
                                className="chat-msg-avatar"
                                onError={(e) => {
                                    e.target.src = avatarUrl(conversation.name);
                                }}
                            />
                        )}
                        <div className="chat-bubble">
                            <p>{msg.content}</p>
                            <span className="chat-bubble-time">
                                {new Date(msg.timestamp.endsWith('Z') ? msg.timestamp : msg.timestamp + 'Z').toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                })}
                            </span>
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="chat-input-area">
                <textarea
                    className="chat-textarea"
                    placeholder="Type a message…"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    rows={1}
                />
                <button
                    className="chat-send-btn"
                    onClick={handleSendMessage}
                    disabled={!messageInput.trim()}
                >
                    Send
                </button>
            </div>
        </>
    );
}

// ─── Main Messaging Page ──────────────────────────────────────────────────────

const TABS = [
    { key: "messages", label: "Messages" },
    { key: "notifications", label: "Notifications" },
];

export default function MessagingPage() {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState("messages");
    const [conversations, setConversations] = useState(null); // null = loading
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [selectedNotification, setSelectedNotification] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [incomingMessage, setIncomingMessage] = useState(null);

    // Fetch conversations function
    const fetchConversations = useCallback(async () => {
        try {
            const raw = await GetConversations();
            const mapped = (raw || []).map((conv) => ({
                id: conv.partnerUserId,
                otherUserId: conv.partnerUserId,
                avatar:
                    conv.partnerStoreLogo ||
                    avatarUrl(conv.partnerStoreName || conv.partnerName),
                name: conv.partnerStoreName || conv.partnerName || "Unknown",
                status: conv.partnerStoreName
                    ? `@${conv.partnerUsername || ""}`
                    : "Active now",
                lastMessage: conv.lastMessageText || "Tap to chat",
                lastMessageTime: conv.lastMessageDate
                    ? timeAgo(conv.lastMessageDate)
                    : "",
                unreadCount: conv.unreadCount || 0,
            }));
            setConversations(mapped);
            return mapped;
        } catch (err) {
            console.error("Failed to load conversations:", err);
            setConversations([]);
            return [];
        }
    }, []);

    // Use refs to get current values in SignalR callbacks
    const selectedConversationRef = useRef(selectedConversation);
    const fetchConversationsRef = useRef(fetchConversations);

    // Update refs when values change
    useEffect(() => {
        selectedConversationRef.current = selectedConversation;
    }, [selectedConversation]);

    // Auto-select from ?with= query param
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const withUserId = params.get("with");
        const storeName = params.get("storeName");
        const storeLogo = params.get("storeLogo");
        if (withUserId) {
            const found = conversations?.find((c) => c.otherUserId === withUserId);
            if (found) {
                setSelectedConversation(found);
            } else {
                setSelectedConversation({
                    id: withUserId,
                    otherUserId: withUserId,
                    avatar: storeLogo || avatarUrl(storeName || "Store"),
                    name: storeName || "Store",
                    status: storeName ? `@${storeName}` : "",
                    lastMessage: "",
                    lastMessageTime: "",
                    unreadCount: 0,
                });
            }
            // Ensure we're on the messages tab
            setActiveTab("messages");
        }
    }, [location.search, conversations]);

    // Load conversations on mount (no periodic refresh - SignalR handles real-time updates)
    useEffect(() => {
        fetchConversations();
    }, [fetchConversations]);

    // SignalR message handler for chat panel updates (global connection handles notifications)
    useEffect(() => {
        let mounted = true;

        const handleMessage = (data) => {
            if (!mounted) return;

            console.log("Chat panel: SignalR message received:", data);

            // SignalR converts PascalCase to camelCase
            const senderId = data.senderId || data.SenderId;
            const senderName = data.senderName || data.SenderName || "Unknown";
            const messageText = data.message || data.Message || "";
            const sentDate = data.sentDate || data.SentDate;

            // If the message is from the current conversation, add it to the messages
            const currentConv = selectedConversationRef.current;
            if (currentConv && currentConv.otherUserId === senderId) {
                setIncomingMessage({
                    senderId,
                    senderName,
                    message: messageText,
                    sentDate,
                    _id: `${senderId}-${sentDate || Date.now()}` // Unique ID to prevent duplicates
                });
            }

            // Refresh conversations to update last message and unread count
            fetchConversationsRef.current();
        };

        signalRService.onMessage(handleMessage);

        return () => {
            mounted = false;
            signalRService.removeMessageCallback(handleMessage);
        };
    }, []);

    function handleSelectConversation(conv) {
        setSelectedConversation(conv);
        setActiveTab("messages");
        navigate(`/messaging?with=${conv.otherUserId}`, { replace: true });
        // Clear unread badge
        setConversations((prev) =>
            prev.map((c) => (c.id === conv.id ? { ...c, unreadCount: 0 } : c))
        );
    }

    function handleNotificationClick(notif) {
        // Show notification in larger view
        setSelectedNotification(notif);
    }

    return (
        <>
            <Navbar user={user} onLogout={logout} />
            <div className="messaging-page">
                {/* Sidebar */}
                <aside className="messaging-sidebar">
                {/* Tabs */}
                <div className="sidebar-tabs">
                    {TABS.map((tab) => (
                        <button
                            key={tab.key}
                            className={`sidebar-tab ${activeTab === tab.key ? "active" : ""}`}
                            onClick={() => setActiveTab(tab.key)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="sidebar-body">
                    {activeTab === "messages" ? (
                        <ConversationList
                            conversations={conversations}
                            selectedId={selectedConversation?.id}
                            onSelect={handleSelectConversation}
                        />
                    ) : (
                        <NotificationsPanel onNotificationClick={handleNotificationClick} />
                    )}
                </div>
            </aside>

            {/* Main area */}
            <main className="messaging-main">
                {activeTab === "messages" ? (
                    <ChatPanel
                        conversation={selectedConversation}
                        currentUserId={user?.userId}
                        incomingMessage={incomingMessage}
                        setIncomingMessage={setIncomingMessage}
                    />
                ) : (
                    <NotificationDetail notification={selectedNotification} />
                )}
            </main>
        </div>
        </>
    );
}
