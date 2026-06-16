import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../../assets/brand/logo.png";
import "./Navbar.css";

export default function Navbar({ user, onLogout }) {
    const [storeSearch, setStoreSearch] = useState("");
    const [itemSearch, setItemSearch] = useState("");
    const navigate = useNavigate();

    function handleStoreSearch(e) {
        if (e.key === "Enter" && storeSearch.trim()) {
            navigate(`/store-search/${storeSearch.trim()}`);
        }
    }

    function handleItemSearch(e) {
        if (e.key === "Enter" && itemSearch.trim()) {
            navigate(`/search/${itemSearch.trim()}`);
        }
    }

    return (
        <nav className="navbar">
            {/* ── Top row ── */}
            <div className="navbar-top">
                <Link to="/" className="navbar-logo">
                    <img src={logo} alt="logo" />
                </Link>

                <div className="navbar-search-group">
                    <div className="navbar-search-box">
                        <span className="navbar-search-icon">🏪</span>
                        <input
                            type="text"
                            placeholder="Store Search"
                            value={storeSearch}
                            onChange={(e) => setStoreSearch(e.target.value)}
                            onKeyDown={handleStoreSearch}
                        />
                    </div>

                    <div className="navbar-search-box">
                        <span className="navbar-search-icon">🔍</span>
                        <input
                            type="text"
                            placeholder="Item Search"
                            value={itemSearch}
                            onChange={(e) => setItemSearch(e.target.value)}
                            onKeyDown={handleItemSearch}
                        />
                    </div>
                </div>

                <div className="navbar-actions">
                    <Link to="/upload-image" className="navbar-btn navbar-btn--blue">
                        <span>📷</span> Upload Image
                    </Link>
                    <button className="navbar-btn navbar-btn--dark" onClick={onLogout}>
                        Log out
                    </button>
                    <Link to="/profile" className="navbar-btn navbar-btn--dark">
                        <span>👤</span> {user?.username ?? "Username"}
                    </Link>
                </div>
            </div>

            {/* ── Bottom row ── */}
            <div className="navbar-bottom">
                <Link to="/chatbot"            className="navbar-pill"># Chat bot</Link>
                <Link to="/discussions"        className="navbar-pill"># Discussions</Link>
                <Link to="/refurbishment"      className="navbar-pill"># Refurbishment Market</Link>
                <Link to="/messaging"          className="navbar-pill"># Messaging</Link>
                <Link to="/cart"               className="navbar-pill">🛒 Cart</Link>
                <Link to="/inbox"              className="navbar-pill">🔔 Inbox</Link>
            </div>
        </nav>
    );
}
