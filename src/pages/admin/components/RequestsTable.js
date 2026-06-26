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
                        {allKeys.map(k => (
                        <tr key={k}>
                            <th>{k}</th>
                            <td>{selected[k] ?? ""}</td>
                        </tr>
                        ))}
                    </tbody>
                    </table>
                </div>
            </div>
        )}
        </>
    );
}