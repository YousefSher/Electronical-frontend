import { useState, useEffect } from "react";
import "./StoreOrders.style.css";
import {
    getStoreOrders,
    getOrderById
} from "../cart-page/API/ordersApi.js";
import NavBar from "../../common/Navbar/Navbar.js";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import { useNavigate } from "react-router-dom";

export default function StoreOrders() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [allOrders, setAllOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [alertData, setAlertData] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchError, setSearchError] = useState(null);
    const [geocodedAddresses, setGeocodedAddresses] = useState({}); // key: orderId, value: address
    
    // Helper function to reverse geocode lat/long
    const reverseGeocode = async (latitude, longitude, orderId) => {
        if (!latitude || !longitude) return;
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
            );
            const data = await response.json();
            if (data.display_name) {
                setGeocodedAddresses(prev => ({ ...prev, [orderId]: data.display_name }));
            }
        } catch (err) {
            console.error("Failed to reverse geocode:", err);
        }
    };

    useEffect(() => {
        async function fetchData() {
            try {
                setLoading(true);
                const ordersData = await getStoreOrders();
                console.log("Fetched store orders:", ordersData);
                setOrders(ordersData);
                setAllOrders(ordersData);
                
                // Reverse geocode each order's customer location
                for (const order of ordersData) {
                    const lat = order.latitude || order.Latitude;
                    const long = order.longitude || order.Longitude;
                    if (lat && long) {
                        reverseGeocode(lat, long, order.id);
                    }
                }
            } catch (err) {
                setAlertData({
                    message: err.message || "Failed to load data",
                    statusCode: err.status || 500,
                    id: Date.now()
                });
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    const handleSearch = async (e) => {
        e.preventDefault();
        const query = searchQuery.trim();
        if (!query) {
            setOrders(allOrders);
            setSearchError(null);
            return;
        }

        try {
            setSearchError(null);
            const order = await getOrderById(query);
            if (order) {
                setOrders([order]);
            }
        } catch (err) {
            setSearchError(err.message || "Order not found");
        }
    };

    return (
        <>
            <NavBar user={user} onLogout={logout} />
            <div className="my-orders-page">
                <div className="my-orders-container">
                    <div className="my-orders-header">
                        <button onClick={() => navigate(-1)} className="btn-secondary" style={{ marginRight: "12px" }}>
                            ← Back
                        </button>
                        <h2>Store Orders</h2>
                    </div>

                    <div className="search-bar-container">
                        <form onSubmit={handleSearch} className="search-bar-form">
                            <input
                                type="text"
                                placeholder="Search order by ID..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="search-input"
                            />
                            <button type="submit" className="search-btn btn-primary">
                                Search
                            </button>
                        </form>
                        {searchError && (
                            <div className="search-error">
                                {searchError}
                            </div>
                        )}
                    </div>

                    {alertData && (
                        <div className={`alert ${alertData.statusCode >= 200 && alertData.statusCode < 300 ? "alert-success" : "alert-error"}`} key={alertData.id}>
                            <span>{alertData.message}</span>
                            <button onClick={() => setAlertData(null)}>×</button>
                        </div>
                    )}

                    {loading ? (
                        <div className="my-orders-loading">Loading orders…</div>
                    ) : orders.length === 0 ? (
                        <div className="my-orders-empty">
                            <p>No orders yet.</p>
                        </div>
                    ) : (
                        <div className="orders-list">
                            {orders.map((order, index) => (
                                <div key={order.id || index} className="order-card">
                                    <div className="order-card-header">
                                        <div>
                                            <h3>Order #{order.id}</h3>
                                            <p className="order-date">
                                                {new Date(order.orderDate || order.OrderCreationDate).toLocaleString()}
                                            </p>
                                        </div>
                                        <span className={`order-state state-${(order.orderState || "Unknown").toLowerCase()}`}>
                                            {order.orderState || "Unknown"}
                                        </span>
                                    </div>

                                    <div className="order-card-body">
                                        <div className="order-items">
                                            {(order.orderItems || []).map((item, idx) => (
                                                <div key={idx} className="order-item">
                                                    <img
                                                        src={item.productImage || "https://placehold.co/80x80/e2e8f0/718096?text=No+Image"}
                                                        alt={item.productName}
                                                        className="item-image"
                                                        onError={(e) => {
                                                            e.target.src = "https://placehold.co/80x80/e2e8f0/718096?text=No+Image";
                                                        }}
                                                    />
                                                    <div className="item-info">
                                                        <p className="item-name">{item.productName}</p>
                                                        <p className="item-quantity">Qty: {item.quantity}</p>
                                                        <p className="item-price">EGP {(item.unitPrice * item.quantity).toFixed(2)}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Customer Location */}
                                        {(order.latitude || order.Latitude) && (order.longitude || order.Longitude) && (
                                            <div className="customer-location">
                                                <h4>Customer Location</h4>
                                                <p className="address-text">
                                                    {geocodedAddresses[order.id] || "Loading address..."}
                                                </p>
                                                <p className="coords-text">
                                                    Lat: {order.latitude || order.Latitude}, Long: {order.longitude || order.Longitude}
                                                </p>
                                            </div>
                                        )}

                                        <div className="order-summary">
                                            <div className="summary-row">
                                                <span>Subtotal:</span>
                                                <span>EGP {order.subTotal?.toFixed(2) || "0.00"}</span>
                                            </div>
                                            <div className="summary-row">
                                                <span>Delivery Fee:</span>
                                                <span>EGP {order.deliveryFee?.toFixed(2) || "0.00"}</span>
                                            </div>
                                            <div className="summary-row total">
                                                <span>Total:</span>
                                                <span>EGP {order.totalAmount?.toFixed(2) || "0.00"}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="order-card-footer">
                                        <button
                                            onClick={() => navigate(`/orders/${order.id}`)}
                                            className="btn-secondary"
                                        >
                                            View Details
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
