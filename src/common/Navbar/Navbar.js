import { useState, useEffect } from "react";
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
import { authFetch } from "../../setup/fetch.js";

export default function Navbar({ user, onLogout }) {
    const [storeSearch, setStoreSearch] = useState("");
    const [itemSearch, setItemSearch] = useState("");
    const [hasUnread, setHasUnread] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        async function checkUnreadStatus() {
            if (!user) return;
            try {
                const response = await authFetch(`${process.env.REACT_APP_API_URL}/api/messaging/unread-status`, {
                    method: "GET",
                });
                if (response.ok) {
                    const data = await response.json();
                    const payload = data.data ?? data;
                    setHasUnread(payload.HasAnyUnread || false);
                }
            } catch (err) {
                console.error("Failed to check unread status:", err);
            }
        }

        checkUnreadStatus();

        // Listen for unread status changes from SignalR
        const handleUnreadStatusChange = () => {
            checkUnreadStatus();
        };

        window.addEventListener("unreadStatusChanged", handleUnreadStatusChange);

        return () => {
            window.removeEventListener("unreadStatusChanged", handleUnreadStatusChange);
        };
    }, [user]);

    function handleStoreSearch(e) {
        if (e.key === "Enter") {
            navigate(`/store-search/${storeSearch.trim()}`);
        }
    }

    function handleItemSearch(e) {
        if (e.key === "Enter") {
            navigate(`/products/${itemSearch.trim()}`);
        }
    }

    return (
        <nav className="navbar">
            <div className="navbar-top">
                <Link to="/" className="navbar-logo">
                    <img src={logo} alt="Electronica" />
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
                    <Link to="/visual-finder" className="navbar-btn navbar-btn--blue">
                        <FontAwesomeIcon icon={faCamera} /> Visual Search
                    </Link>
                    {user && (
                        <>
                            <button className="navbar-btn navbar-btn--dark" onClick={() => {
                                onLogout();
                            }}>
                                Log out
                            </button>
                            <Link to="/profile" className="navbar-btn navbar-btn--dark">
                                <FontAwesomeIcon icon={faUser} /> {user?.username ?? "Username"}
                            </Link>
                        </>
                    )}
                    {!user && (
                        <Link to="/login" className="navbar-btn navbar-btn--dark">
                            Log In / Sign Up
                        </Link>
                    )}
                </div>
            </div>

            <div className="navbar-bottom">
                <Link to="/refurbishment-market" className="navbar-pill">
                    <span>#</span> Refurbishment Market
                </Link>
                {user && (
                    <>
                        <Link to="/chatbot" className="navbar-pill">
                            <span>#</span> Tech Assistant
                        </Link>
                        {user.role === "Customer" ? (
                            <Link to="/store/application-step2" className="navbar-pill">
                                Become A Store Owner
                            </Link>
                        ) : null}
                        <Link to="/discussions" className="navbar-pill">
                            <span>#</span> Discussions
                        </Link>
                        {/* Messaging & Notifications link — same page handles DMs and notifications */}
                        <Link to="/messaging" className={`navbar-pill ${hasUnread ? "navbar-pill--highlight" : ""}`}>
                            <FontAwesomeIcon icon={faBell} /> Messaging & Notifications
                        </Link>
                        {user.role === "Admin" || user.role === "SuperAdmin" ? (
                            <Link to="/admin-panel" className="navbar-pill">
                                <span>#</span> Admin Panel
                            </Link>
                        ) : null}
                        {user.role === "StoreOwner" && (
                            <Link to={`/store-page/${user.storeId}`} className="navbar-pill">
                                <span>#</span> Store Page
                            </Link>
                        )}
                        <Link to="/cart" className="navbar-pill">
                            <FontAwesomeIcon icon={faCartShopping} /> Cart
                        </Link>
                    </>
                )}
            </div>
        </nav>
    );
}