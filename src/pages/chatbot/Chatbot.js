import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import NavBar from "../../common/Navbar/Navbar.js";
import { askChatbot, getChatHistory } from "./API/chatbotService.js";
import "./chatbot.css";

function parseBotResponse(rawText, rawRecs) {
    let generalText = rawText || "Here are some recommendations based on your request.";
    let parsedRecs = rawRecs ? [...rawRecs] : [];

    // Extract products from the text if they are embedded (e.g. from history)
    const productsMatch = generalText.match(/\[Products recommended to user:\s*(.*?)\]/i);
    if (productsMatch) {
        if (parsedRecs.length === 0) {
            const productsStr = productsMatch[1];
            const productRegex = /ID\s+([a-zA-Z0-9\-]+):\s+(.*?)\s+for\s+([\d.]+)\s+EGP/gi;
            let pMatch;
            while ((pMatch = productRegex.exec(productsStr)) !== null) {
                parsedRecs.push({
                    id: pMatch[1],
                    name: pMatch[2].trim(),
                    price: parseFloat(pMatch[3]),
                    brand: "",
                    specs: []
                });
            }
        }
        // Strip the embedded products string from the text
        const debugIndex = generalText.indexOf(productsMatch[0]);
        if (debugIndex !== -1) {
            generalText = generalText.substring(0, debugIndex).trim();
        }
    }

    if (parsedRecs.length > 0 && generalText) {
        const regex = /\[(.*?)\]\s*[—\-:]\s*(.*?)(?=\s*\[|$)/gs;
        let match;
        let extractedNotes = {};
        let firstMatchIndex = -1;

        while ((match = regex.exec(generalText)) !== null) {
            if (firstMatchIndex === -1) firstMatchIndex = match.index;

            const productName = match[1].trim().toLowerCase();
            let rawReason = match[2].trim();
            let matchType = "Recommendation";

            if (/^exact match/i.test(rawReason)) {
                matchType = "Exact Match";
                rawReason = rawReason.replace(/^exact match[.:\-]*\s*/i, "").trim();
            } else if (/^value alternative/i.test(rawReason)) {
                matchType = "Value Alternative";
                rawReason = rawReason.replace(/^value alternative[.:\-]*\s*/i, "").trim();
            }

            extractedNotes[productName] = { type: matchType, text: rawReason };
        }

        if (firstMatchIndex > 0) {
            generalText = generalText.substring(0, firstMatchIndex).trim();
        } else if (firstMatchIndex === 0) {
            generalText = "I found some great options for you:";
        }

        if (Object.keys(extractedNotes).length > 0) {
            parsedRecs = parsedRecs.map(rec => {
                const recNameLower = rec.name.toLowerCase();
                const matchedKey = Object.keys(extractedNotes).find(key =>
                    recNameLower.includes(key) || key.includes(recNameLower)
                );
                const note = matchedKey ? extractedNotes[matchedKey] : null;

                return {
                    ...rec,
                    matchType: note ? note.type : "Recommendation",
                    justification: note ? note.text : ""
                };
            });
        }
    }

    return { generalText, parsedRecs };
}

export default function Chatbot() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [isNewChat, setIsNewChat] = useState(true);

    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // LOAD HISTORY ON MOUNT
    useEffect(() => {
        async function loadHistory() {
            const history = await getChatHistory();
            
            // Handle both cases: history is an array of messages, or an object with a .messages property
            const msgsArray = Array.isArray(history) ? history : history?.messages;

            if (msgsArray && msgsArray.length > 0) {
                setIsNewChat(false);

                const formattedMessages = msgsArray.map(msg => {
                    const isBot = msg.messageFrom.toLowerCase() === "bot";

                    if (isBot) {
                        const parsed = parseBotResponse(msg.messageText, msg.recommendedProducts || []);
                        return {
                            id: msg.id,
                            sender: "bot",
                            text: parsed.generalText,
                            recommendations: parsed.parsedRecs
                        };
                    }
                    return {
                        id: msg.id,
                        sender: "user",
                        text: msg.messageText,
                        recommendations: []
                    };
                });

                setMessages(formattedMessages);
            } else {
                setMessages([{
                    id: Date.now(),
                    sender: "bot",
                    text: "Hello! I am your AI Product Recommendation Specialist. What kind of device are you looking for today?",
                    recommendations: []
                }]);
            }
        }

        loadHistory();
    }, []);

    const handleSend = async () => {
        if (!input.trim() || loading) return;

        const userMsg = input.trim();
        setInput("");

        setMessages(prev => [...prev, {
            id: Date.now(),
            sender: "user",
            text: userMsg,
            recommendations: []
        }]);

        setLoading(true);

        try {
            const result = await askChatbot(userMsg, isNewChat);
            if (isNewChat) setIsNewChat(false);
            
            const { generalText, parsedRecs } = parseBotResponse(
                result.explanationText,
                result.recommendations
            );

            setMessages(prev => [...prev, {
                id: Date.now(),
                sender: "bot",
                text: generalText,
                recommendations: parsedRecs
            }]);

        } catch (error) {
            setMessages(prev => [...prev, {
                id: Date.now(),
                sender: "bot",
                text: "I'm sorry, I'm having trouble connecting right now. Please try again later.",
                recommendations: []
            }]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const startNewChat = () => {
        setMessages([
            {
                id: Date.now(),
                sender: "bot",
                text: "Hello! I am your AI Product Recommendation Specialist. What kind of device are you looking for today?",
                recommendations: []
            }
        ]);
        setIsNewChat(true);
        setInput("");
    };

    const handleSearchProduct = (productName) => {
        navigate(`/products/${encodeURIComponent(productName)}`);
    };

    return (
        <div className="chatbot-page-wrapper">
            <NavBar user={user} onLogout={logout} />

            <div className="chatbot-container">
                <div className="chatbot-header">
                    <div className="chatbot-header-info">
                        <h1>Tech Assistant</h1>
                        <p>Ask for product recommendations</p>
                    </div>
                    <button className="chatbot-new-btn" onClick={startNewChat}>
                        New Chat
                    </button>
                </div>

                <div className="chatbot-messages-area">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`chat-message ${msg.sender}`}>
                            <div className="message-bubble">
                                {msg.text}
                            </div>

                            {msg.recommendations && msg.recommendations.length > 0 && (
                                <div className="recommendations-container">
                                    {msg.recommendations.map((rec) => (
                                        <div key={rec.id} className="recommendation-card">
                                            {rec.matchType && (
                                                <div className={`rec-match-badge ${rec.matchType === 'Exact Match' ? 'badge-exact' : rec.matchType === 'Value Alternative' ? 'badge-value' : 'badge-default'}`}>
                                                    {rec.matchType === 'Exact Match' ? '✅ Exact Match' : rec.matchType === 'Value Alternative' ? '💡 Value Alternative' : `📌 ${rec.matchType}`}
                                                </div>
                                            )}

                                            <div className="rec-card-header">
                                                <div>
                                                    <h3 className="rec-card-title">{rec.name}</h3>
                                                    {rec.brand && <span className="rec-card-brand">Brand: {rec.brand}</span>}
                                                </div>
                                                <div className="rec-card-price">{rec.price} EGP</div>
                                            </div>

                                            {rec.justification && (
                                                <p className="rec-justification">{rec.justification}</p>
                                            )}

                                            {rec.specs && rec.specs.length > 0 && (
                                                <div className="rec-card-specs">
                                                    {rec.specs.map((spec, idx) => (
                                                        <span key={idx} className="spec-badge">{spec}</span>
                                                    ))}
                                                </div>
                                            )}

                                            <div className="rec-card-actions">
                                                <button
                                                    className="rec-view-btn"
                                                    onClick={() => handleSearchProduct(rec.name)}
                                                >
                                                    Search Product
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}

                    {loading && (
                        <div className="chat-message bot">
                            <div className="message-bubble">
                                <div className="typing-indicator">
                                    <span className="typing-dot"></span>
                                    <span className="typing-dot"></span>
                                    <span className="typing-dot"></span>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <div className="chatbot-input-area">
                    <input
                        className="chatbot-input"
                        placeholder="E.g., I need a laptop for gaming under 50,000 EGP..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={loading}
                    />
                    <button
                        className="chatbot-send-btn"
                        onClick={handleSend}
                        disabled={!input.trim() || loading}
                    >
                        Send
                    </button>
                </div>
            </div>
        </div>
    );
}