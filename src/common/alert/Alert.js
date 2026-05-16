import { useState, useEffect } from "react";

export default function Alert({ message, statusCode }) {
    const [visible, setVisible] = useState(true);

    const getStyle = (code) => {
        if (!code) return { background: "#eee", color: "#000" };

        if (code >= 500) return { background: "#fdecea", color: "#b71c1c", border: "1px solid #f5c6cb" };
        if (code >= 400) return { background: "#fff3e0", color: "#e65100", border: "1px solid #ffe0b2" };
        if (code >= 200 && code < 300) return { background: "#e8f5e9", color: "#1b5e20", border: "1px solid #c8e6c9" };

        return { background: "#e3f2fd", color: "#0d47a1", border: "1px solid #bbdefb" };
    };

    useEffect(() => {
        setVisible(true);
        const timer = setTimeout(() => setVisible(false), 5000);
        return () => clearTimeout(timer);
    }, [message]);

    if (!visible) return null;

    return (
        <div style={{
            ...getStyle(statusCode),
            padding: "12px 16px",
            borderRadius: "6px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1rem"
        }}>
            <span>{message}</span>
            <button
                onClick={() => setVisible(false)}
                style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontWeight: "bold",
                    fontSize: "16px"
                }}
            >
                ✕
            </button>
        </div>
    );
}