import { useState } from "react";

export default function Alert({ message, statusCode }) {
const [visible, setVisible] = useState(true);

if (!visible) return null;

const getStyle = (code) => {
    if (code >= 500) return { background: "#fdecea", color: "#b71c1c", border: "1px solid #f5c6cb" };
    if (code >= 400) return { background: "#fff3e0", color: "#e65100", border: "1px solid #ffe0b2" };
    if (code >= 200) return { background: "#e8f5e9", color: "#1b5e20", border: "1px solid #c8e6c9" };
    return         { background: "#bcbcbc", color: "#000000", border: "1px solid #77a5d3" };
};

return (
    <div style={{ ...getStyle(statusCode), padding: "12px 16px", borderRadius: "6px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
    <span>{message}</span>
    <button onClick={() => setVisible(false)} style={{ background: "none", border: "none", cursor: "pointer", fontWeight: "bold", fontSize: "16px" }}>✕</button>
    </div>
);
}