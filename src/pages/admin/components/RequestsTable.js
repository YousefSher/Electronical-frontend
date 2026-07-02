import { useState } from "react";
import "./table.css";

export default function RequestsTable({ data, summaryKeys, onAccept, onReject }) {
    const [selected, setSelected] = useState(null);
    if (!data || data.length === 0) return <p>No pending requests</p>;
    if (!data[0]) return <p>No pending requests</p>;
    const allKeys = Object.keys(data[0]);
    return (
        <>
        <table>
            <thead>
            <tr>
                {summaryKeys.map(k => <th key={k}>{k}</th>)}
                <th>Actions</th>
            </tr>
            </thead>
            <tbody>
            {data.map((row, i) => (
            <tr key={i}>
                {summaryKeys.map(k => (
                <td key={k}>{row[k] ?? ""}</td>
                ))}

                {!row.Roles?.includes("SuperAdmin") ? (
                <td>
                    <div style={{ display: "flex", gap: "8px" }}>
                        <button className="categories-btn" style={{ background: "#475569" }} onClick={() => setSelected(row)}>More Info</button>
                        <button className="accept-btn" onClick={() => onAccept(row.requestId || row.id)}>Accept</button>
                        <button className="reject-btn" onClick={() => onReject(row.requestId || row.id)}>Reject</button>
                    </div>
                </td>
                ) : (
                <td />
                )}
            </tr>
            ))}
            </tbody>
        </table>

        {selected && (
            <div className="modal-background" onClick={() => setSelected(null)}>
                <div className="modal" onClick={e => e.stopPropagation()}> 
                    <button className="modal-close" onClick={() => setSelected(null)}>X</button>
                    <table>
                    <tbody>
                        {allKeys.map(k => {
                            const val = selected[k];
                            let displayVal = val ?? "";
                            if (val && typeof val === "object") {
                                if (Array.isArray(val)) {
                                    displayVal = val.map((v, i) => (
                                        <div key={i} style={{ marginBottom: "4px", padding: "4px", background: "#f8fafc", borderRadius: "4px", border: "1px solid #e2e8f0" }}>
                                            {typeof v === "object" ? Object.entries(v).map(([subK, subV]) => (
                                                <div key={subK}><strong>{subK}:</strong> {String(subV)}</div>
                                            )) : String(v)}
                                        </div>
                                    ));
                                } else {
                                    displayVal = <pre style={{ margin: 0, whiteSpace: "pre-wrap", fontSize: "0.85rem" }}>{JSON.stringify(val, null, 2)}</pre>;
                                }
                            }
                            return (
                                <tr key={k}>
                                    <th>{k}</th>
                                    <td>{displayVal}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                    </table>
                </div>
            </div>
        )}
        </>
    );
}