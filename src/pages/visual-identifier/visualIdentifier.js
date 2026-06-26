import { useState, useRef } from "react";
import React from "react";
import { identifyProduct } from "./API/visualIdentifierService";
import "./visualIdentifier.css";
import logo from "../../assets/brand/Electronica_logo_no_background.png";
import imageIcon from "../../assets/svg/image-icon.jpg";
import { useAuth } from "../../setup/app-context-manager/AuthContext";
import NavBar from "../../common/Navbar/Navbar.js";
import { useNavigate } from "react-router-dom";

export default function ImageSearch() {
    const { user, logout } = useAuth();
    const [preview, setPreview] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const fileRef = useRef();
    const navigate = useNavigate();

    function handleFile(file) {
        if (!file) return;
        setResult(null);
        setSelectedFile(file);
        setPreview(URL.createObjectURL(file));
    }

    const handleSearch = async () => {
        setLoading(true);
        await identifyProduct(selectedFile).then(
            res => setResult(res)
        ).catch(() => setResult({ outcome: "Unknown", value: "Failed to identify product. Please try again." }));

        setLoading(false);
    };

    const showTable = result && (result.outcome === "ExactMatch" || result.outcome === "SuggestedMatches");

    const outcomeConfig = {
        NeedsBetterInput: { icon: "⚠️", label: "Needs Better Image", class: "outcome-warning" },
        ExactMatch: { icon: "✅", label: "Exact Match", class: "outcome-success" },
        SuggestedMatches: { icon: "🔍", label: "Suggested Matches", class: "outcome-info" },
        Unknown: { icon: "❓", label: "Unknown Item", class: "outcome-error" }
    };

    return (
        <div className="visual-id-wrapper">
            <NavBar user={user} onLogout={logout} />
            <div className="visual-identifier-page">
                <div className="visual-id-header">
                    <h1 className="visual-identifier-title">Visual Search</h1>
                    <p className="visual-identifier-sub">
                        Upload an image to identify a tech product & Search for it instantly.
                    </p>
                    <p className="visual-identifier-hint">
                        Max size: <strong>2 MB</strong> (JPEG, PNG, WEBP). Pro tip: Make sure model numbers or branding are clearly visible for more accurate results.
                    </p>
                </div>

                <div className="visual-id-content">
                    <div className="visual-id-left">
                        <div
                            className={`visual-identifier-dropzone ${preview ? "has-image" : ""}`}
                            onClick={() => fileRef.current.click()}
                            onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}
                            onDragOver={e => e.preventDefault()}
                        >
                            {preview ? (
                                <img src={preview} alt="preview" className="visual-identifier-preview" />
                            ) : (
                                <div className="visual-id-placeholder">
                                    <span className="visual-identifier-icon">📸</span>
                                    <p>Click or drag to upload</p>
                                </div>
                            )}
                            <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => handleFile(e.target.files[0])} />
                        </div>
                        {preview && (
                            <button className="visual-identifier-btn" onClick={handleSearch} disabled={loading}>
                                {loading ? "Analyzing Image..." : "Identify Product"}
                            </button>
                        )}
                    </div>

                    {result && (
                        <div className="visual-id-right">
                            <div className="visual-id-result-card">
                                <div className="visual-id-outcome-header">
                                    <span className={`visual-id-badge ${outcomeConfig[result.outcome]?.class || "outcome-error"}`}>
                                        {outcomeConfig[result.outcome]?.icon} {outcomeConfig[result.outcome]?.label || "Error"}
                                    </span>
                                </div>

                                {result.value && <p className="visual-identifier-value">{result.value}</p>}

                                {showTable && result.identifiedProducts?.length > 0 && (
                                    <div className="visual-id-table-wrapper">
                                        <table className="visual-identifier-table">
                                            <thead>
                                                <tr>
                                                    <th>Product Name</th>
                                                    <th>Brand</th>
                                                    <th>Confidence</th>
                                                    <th>Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {result.identifiedProducts.map((p, i) => (
                                                    <tr key={i}>
                                                        <td>
                                                            <strong>{p.name}</strong>
                                                            {p.model && <span className="visual-id-model">Model: {p.model}</span>}
                                                            {p.year && <span className="visual-id-year">({p.year})</span>}
                                                        </td>
                                                        <td>{p.brand}</td>
                                                        <td>
                                                            <div className="confidence-bar-bg">
                                                                <div className="confidence-bar-fill" style={{ width: `${p.confidenceScore}%` }}></div>
                                                            </div>
                                                            <span className="confidence-text">{p.confidenceScore}%</span>
                                                        </td>
                                                        <td>
                                                            <button
                                                                className="visual-identifier-search-btn"
                                                                onClick={() => navigate(`/products/${encodeURIComponent(p.name)}`)}
                                                            >
                                                                Search Product
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}