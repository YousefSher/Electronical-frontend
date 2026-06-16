import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faStore,
    faMagnifyingGlass,
    faCamera,
    faUser,
    faCartShopping,
    faBell,
} from "@fortawesome/free-solid-svg-icons";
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
            <div className="navbar-top">
                <Link to="/" className="navbar-logo">
                    <img src={logo} alt="logo" />
                </Link>
                <div className="navbar-search-group">
                    <div className="navbar-search-box">
                        <FontAwesomeIcon icon={faStore} className="navbar-search-icon" />
                        <input
                            type="text"
                            placeholder="Store Search"
                            value={storeSearch}
                            onChange={(e) => setStoreSearch(e.target.value)}
                            onKeyDown={handleStoreSearch}
                        />
                    </div>
                    <div className="navbar-search-box">
                        <FontAwesomeIcon icon={faMagnifyingGlass} className="navbar-search-icon" />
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
                        <FontAwesomeIcon icon={faCamera} /> Upload Image
                    </Link>
                    <button className="navbar-btn navbar-btn--dark" onClick={onLogout}>
                        Log out
                    </button>
                    <Link to="/profile" className="navbar-btn navbar-btn--dark">
                        <FontAwesomeIcon icon={faUser} /> {user?.username ?? "Username"}
                    </Link>
                </div>
            </div>
            <div className="navbar-bottom">
                <Link to="/messaging/chatbot" className="navbar-pill"><span>#</span> Chat bot</Link>
                <Link to="/discussions" className="navbar-pill"><span>#</span> Discussions</Link>
                <Link to="/refurbishment-market" className="navbar-pill"><span>#</span> Refurbishment Market</Link>
                <Link to="/messaging" className="navbar-pill"><span>#</span> Messaging</Link>
                {user.role == "Admin" && (
                    <Link to="/admin-panel" className="navbar-pill"><span>#</span> Admin Panel</Link>
                )}
                {user.role == "StoreOwner" && (
                    <Link to="/store-page" className="navbar-pill"><span>#</span> Store Page</Link>
                )}
                <Link to="/cart" className="navbar-pill"><FontAwesomeIcon icon={faCartShopping} />Cart</Link>
                <Link to="/inbox" className="navbar-pill"><FontAwesomeIcon icon={faBell} />Inbox</Link>
            </div>
        </nav>
    );
}
