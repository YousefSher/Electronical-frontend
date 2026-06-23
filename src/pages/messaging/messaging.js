import { useState, useEffect, useRef } from "react";
import { SendMessage, GetConversation, MarkAsRead, ChatBotConversation } from "./API/messagingService.js";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import "./messaging.style.css";
import NavBar from "../../common/Navbar/Navbar.js";
export default function Messaging(){
    const { user,logout } = useAuth();
    const [conversations, setConversations] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [messageInput, setMessageInput] = useState("");
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const isChatBot = selectedConversation?.isChatBot;
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);
    useEffect(() => {
        if (!selectedConversation || isChatBot) return;
        async function load() {
            setLoading(true);
            try {
                const data = await GetConversation(selectedConversation.otherUserId);
                setMessages(data.messages.map(msg => ({
                    id: msg.Id,
                    content: msg.MessageText,
                    sender: msg.SenderUserId,
                    timestamp: msg.SentDate,
                    isOwn: msg.SenderUserId === user.userId
                })));
                await MarkAsRead(selectedConversation.otherUserId);
            } catch (err) {
                console.error("Failed to load conversation:", err);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [selectedConversation, user.userId, isChatBot]);
    async function handleSendMessage() {
        if (!messageInput.trim() || !selectedConversation) return;
        const userMsg = {
            id: `msg-${Date.now()}`,
            content: messageInput,
            isOwn: true
        };
        setMessages(prev => [...prev, userMsg]);
        setMessageInput("");
        setLoading(true);
        try {
            if (isChatBot) {
                const response = await ChatBotConversation(messageInput, messages.length === 0);
                const botMsg = {
                    id: `msg-${Date.now() + 1}`,
                    content: response.explanationText,
                    recommendations: response.recommendations,
                    isOwn: false
                };
                setMessages(prev => [...prev, botMsg]);
            } else {
                const response = await SendMessage(selectedConversation.otherUserId, messageInput);
                const botMsg = {
                    id: response.Id,
                    content: response.MessageText,
                    isOwn: false
                };
                setMessages(prev => [...prev, botMsg]);
            }
        } catch (err) {
            console.error("Send failed:", err);
            setMessages(prev => prev.filter(m => m.id !== userMsg.id));
        } finally {
            setLoading(false);
        }
    }
    function handleKeyDown(e) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    }
    return (
        <>
        <NavBar user={user} onLogout={logout} />
        <div className="messaging-container">
            <aside className="messaging-sidebar">
                <h2 className="messaging-sidebar-title">Conversations</h2>
                <div className="messaging-conversations-list">
                    <div
                        className={`messaging-conversation-item ${isChatBot ? "active" : ""}`}
                        onClick={() => { setSelectedConversation({ isChatBot: true }); setMessages([]); }}
                    >
                        <span className="messaging-chatbot-icon">🤖</span>
                        <div className="messaging-conv-text">
                            <p className="messaging-conv-name">Chat Assistant</p>
                            <p className="messaging-conv-preview">AI helper</p>
                        </div>
                    </div>

                    {conversations.map(conv => (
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
                        </div>
                    ))}
                </div>
            </aside>

            <main className="messaging-main">
                {selectedConversation ? (
                    <>
                        <div className="messaging-header">
                            <div className="messaging-header-left">
                                {isChatBot ? (
                                    <span className="messaging-header-icon">🤖</span>
                                ) : (
                                    <img src={selectedConversation.avatar} alt="avatar" className="messaging-header-avatar" />
                                )}
                                <div>
                                    <h1 className="messaging-header-name">
                                        {isChatBot ? "Chat Assistant" : selectedConversation.name}
                                    </h1>
                                </div>
                            </div>
                        </div>

                        <div className="messaging-messages">
                            {messages.map(msg => (
                                <div key={msg.id} className={`messaging-message ${msg.isOwn ? "own" : "other"}`}>
                                    {!msg.isOwn && <span className="messaging-msg-icon">🤖</span>}
                                    <div className="messaging-msg-bubble">
                                        <p>{msg.content}</p>
                                    </div>

                                    {msg.recommendations && (
                                        <div className="messaging-recommendations">
                                            {msg.recommendations.map(rec => (
                                                <div key={rec.Id} className="messaging-rec-card">
                                                    <h4>{rec.Name}</h4>
                                                    <p className="messaging-rec-brand">{rec.Brand}</p>
                                                    <p className="messaging-rec-price">${rec.Price.toFixed(2)}</p>
                                                    {rec.Rating && <span className="messaging-rec-rating">⭐ {rec.Rating.toFixed(1)}</span>}
                                                    <button onClick={() => window.location.href = `/product/${rec.Id}`} className="messaging-rec-btn">
                                                        View
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        <div className="messaging-input-area">
                            <textarea
                                className="messaging-textarea"
                                placeholder="Type a message..."
                                value={messageInput}
                                onChange={(e) => setMessageInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                disabled={loading}
                                rows={1}
                            />
                            <button
                                className="messaging-send-btn"
                                onClick={handleSendMessage}
                                disabled={!messageInput.trim() || loading}
                            >
                                {loading ? "..." : "Send"}
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="messaging-empty-state">
                        <p>Select a conversation</p>
                    </div>
                )}
            </main>
        </div></>
    );
}