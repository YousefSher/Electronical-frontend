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
                    <button onClick={() => setSelected(row)}>More Info</button>
                    <button onClick={() => onAccept(row)}>Accept Request</button>
                    <button onClick={() => onReject(row)}>Reject Request</button>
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