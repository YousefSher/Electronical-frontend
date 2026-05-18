import { useState, useRef } from "react";
import React from "react";
import { identifyProduct } from "./API/visualIdentifierService";
import "./visualIdentifier.css";
import logo from "../../assets/brand/logo.png";
import imageIcon from "../../assets/svg/image-icon.jpg";
/*const MOCK_RESULT = {
    type: "SuggestedMatches",
    value: "Image is slightly blurry, results may vary.",
    products: [
        { name: "Samsung 980 Pro", brand: "Samsung", year: "2021", model: "MZ-V8P1T0B", score: "97%" },
        { name: "Samsung 970 Evo Plus", brand: "Samsung", year: "2019", model: "MZ-V7S1T0B", score: "81%" },
    ]
};*/
export default function ImageSearch() {
    const [preview, setPreview] = useState(null);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const fileRef = useRef();
    function handleFile(file) {
        if (!file) return;
        setResult(null);
        setPreview(URL.createObjectURL(file));
    }
    const handleSearch = async () => {
        setLoading(true);
        await identifyProduct(preview).then(
            res => setResult(res)
        ).catch(() => setResult({ type: "Unknown", value: "Failed to identify product. Please try again." }));
        setLoading(false);
    };
    const showTable = result && (result.type === "ExactMatch" || result.type === "SuggestedMatches");
    return (
        <div className="visual-identifier-page">
            <div className="visual-identifier-logo"><img src={logo} alt="Logo" /></div>
            <h1 className="visual-identifier-title">Upload Image</h1>
            <p className="visual-identifier-sub">
                {result ? "Agree to continue?" : "Just click the icon and choose the item image, find items quicker without typing"}
            </p>
            <div className="visual-identifier-dropzone" onClick={() => fileRef.current.click()} onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }} onDragOver={e => e.preventDefault()}>
                {preview ? <img src={preview} alt="preview" className="visual-identifier-preview" /> : <span className="visual-identifier-icon"><img src={imageIcon} alt="Image Icon" /></span>}
                <input ref={fileRef} type="file" accept="image/*" style={{display:"none"}} onChange={e => handleFile(e.target.files[0])} />
            </div>
            {preview && !loading && <button className="visual-identifier-btn" onClick={handleSearch}>Search</button>}
            {loading && <p className="visual-identifier-loading">Searching...</p>}
            {result && <>
                <div className="visual-identifier-outcome">
                    <span className="visual-identifier-outcome-title">Outcome</span>
                    {["NeedsBetterInput", "ExactMatch", "SuggestedMatches", "Unknown"].map((t, i, arr) => (
                        <span key={t}>
                            <span className={t === result.type ? "visual-identifier-step visual-identifier-step--on" : "visual-identifier-step"}>{t}</span>
                            {i < arr.length - 1 && <span className="visual-identifier-arrow"> → </span>}
                        </span>
                    ))}
                </div>
                {result.value && <p className="visual-identifier-value">{result.value}</p>}
                {showTable && <table className="visual-identifier-table">
                    <thead><tr><th>Name</th><th>Brand</th><th>Year</th><th>Model</th><th>Confidence</th><th></th></tr></thead>
                    <tbody>
                        {result.products.map((p, i) => (
                            <tr key={i}>
                                <td>{p.name}</td><td>{p.brand}</td><td>{p.year}</td><td>{p.model}</td><td>{p.score}</td>
                                <td><button className="visual-identifier-search-btn">Search</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>}
            </>}
        </div>
    );
}
