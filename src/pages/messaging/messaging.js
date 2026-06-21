import { useState, useEffect, useRef } from "react";
import { SendMessage, GetConversation, MarkAsRead } from "./API/messagingService.js";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import "./Messaging.css";

export default function Messaging(){
    const { user } = useAuth();
    const [conversations, setConversations] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [messageInput, setMessageInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(false);
    const [nextCursor, setNextCursor] = useState({ id: null, date: null });
    const messagesEndRef = useRef(null);
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);
    useEffect(() => {
        if (!selectedConversation) return;

        async function loadConversation() {
            setLoading(true);
            try {
                const data = await GetConversation(selectedConversation.otherUserId);
                const transformedMessages = data.messages.map(msg => ({
                    id: msg.Id,
                    content: msg.MessageText,
                    sender: msg.SenderUserId,
                    senderName: msg.SenderName,
                    timestamp: msg.SentDate,
                    isOwn: msg.SenderUserId === user.userId,
                    isRead: msg.IsRead
                }));
                setMessages(transformedMessages);
                setHasMore(data.hasMore);
                setNextCursor({ id: data.nextCursorId, date: data.nextCursorDate });
                await MarkAsRead(selectedConversation.otherUserId);
            } catch (err) {
                console.error("Failed to load conversation:", err);
            } finally {
                setLoading(false);
            }
        }
        loadConversation();
    }, [selectedConversation, user.userId]);

    async function handleSendMessage() {
        if (!messageInput.trim() || !selectedConversation) return;

        const optimisticMessage = {
            id: `temp-${Date.now()}`,
            content: messageInput,
            sender: user.userId,
            senderName: user.username,
            timestamp: new Date().toISOString(),
            isOwn: true,
            isRead: true
        };
        setMessages(prev => [...prev, optimisticMessage]);
        setMessageInput("");

        try {
            const response = await SendMessage(selectedConversation.otherUserId, messageInput);
            
            setMessages(prev => 
                prev.map(msg => 
                    msg.id === optimisticMessage.id
                        ? {
                            id: response.Id,
                            content: response.MessageText,
                            sender: response.SenderUserId,
                            senderName: response.SenderName,
                            timestamp: response.SentDate,
                            isOwn: true,
                            isRead: response.IsRead
                        }
                        : msg
                )
            );
        } catch (err) {
            console.error("Failed to send message:", err);
            setMessages(prev => prev.filter(m => m.id !== optimisticMessage.id));
        }
    }

    function handleKeyDown(e) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    }

    async function handleLoadMore() {
        if (!selectedConversation || !hasMore || loading) return;

        setLoading(true);
        try {
            const data = await GetConversation(selectedConversation.otherUserId, 20, nextCursor.id, nextCursor.date);
            
            const transformedMessages = data.messages.map(msg => ({
                id: msg.Id,
                content: msg.MessageText,
                sender: msg.SenderUserId,
                senderName: msg.SenderName,
                timestamp: msg.SentDate,
                isOwn: msg.SenderUserId === user.userId,
                isRead: msg.IsRead
            }));

            setMessages(prev => [...transformedMessages, ...prev]);
            setHasMore(data.hasMore);
            setNextCursor({ id: data.nextCursorId, date: data.nextCursorDate });
        } catch (err) {
            console.error("Failed to load more messages:", err);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="messaging-container">
            <aside className="messaging-sidebar">
                <h2 className="messaging-sidebar-title">Conversations</h2>
                <div className="messaging-conversations-list">
                    {conversations.length === 0 ? (
                        <p style={{ padding: "16px", textAlign: "center", color: "#9ca3af", fontSize: "14px" }}>
                            No conversations yet
                        </p>
                    ) : (
                        conversations.map(conv => (
                            <div
                                key={conv.id}
                                className={`messaging-conversation-item ${selectedConversation?.id === conv.id ? "active" : ""}`}
                                onClick={() => setSelectedConversation(conv)}
                            >
                                <img src={conv.avatar} alt={conv.name} className="messaging-avatar" />
                                <div className="messaging-conv-text">
                                    <p className="messaging-conv-name">{conv.name}</p>
                                    <p className="messaging-conv-preview">{conv.lastMessage}</p>
                                </div>
                                <span className="messaging-conv-time">{conv.lastMessageTime}</span>
                            </div>
                        ))
                    )}
                </div>
            </aside>
            <main className="messaging-main">
                {selectedConversation ? (
                    <>
                        <div className="messaging-header">
                            <div className="messaging-header-left">
                                <img src={selectedConversation.avatar} alt={selectedConversation.name} className="messaging-header-avatar" />
                                <div>
                                    <h1 className="messaging-header-name">{selectedConversation.name}</h1>
                                    <p className="messaging-header-status">{selectedConversation.status || "Active now"}</p>
                                </div>
                            </div>
                        </div>
                        <div className="messaging-messages">
                            {hasMore && (
                                <button onClick={handleLoadMore} className="messaging-load-more" disabled={loading}>
                                    {loading ? "Loading..." : "Load older messages"}
                                </button>
                            )}
                            
                            {messages.length === 0 && !loading ? (
                                <p className="messaging-empty">No messages yet. Start the conversation!</p>
                            ) : (
                                messages.map(msg => (
                                    <div
                                        key={msg.id}
                                        className={`messaging-message ${msg.isOwn ? "own" : "other"}`}
                                    >
                                        {!msg.isOwn && (
                                            <img src={selectedConversation.avatar} alt="sender" className="messaging-msg-avatar" />
                                        )}
                                        <div className="messaging-msg-bubble">
                                            <p>{msg.content}</p>
                                            <span className="messaging-msg-time">
                                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        <div className="messaging-input-area">
                            <textarea
                                className="messaging-textarea"
                                placeholder="Type a message..."
                                value={messageInput}
                                onChange={(e) => setMessageInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                rows={1}
                            />
                            <button
                                className="messaging-send-btn"
                                onClick={handleSendMessage}
                                disabled={!messageInput.trim()}
                            >
                                Send
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="messaging-empty-state">
                        <p>Select a conversation to start messaging</p>
                    </div>
                )}
            </main>
        </div>
    );
}