import { useState, useEffect } from "react";
import "./MyOrders.style.css";
import { getMyOrders, getOrderById } from "../cart-page/API/ordersApi.js";
import Navbar from "../../common/Navbar/Navbar.js";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import { useNavigate } from "react-router-dom";

export default function MyOrders() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [allOrders, setAllOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [alertData, setAlertData] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchError, setSearchError] = useState(null);

    useEffect(() => {
        async function fetchOrders() {
            try {
                setLoading(true);
                const data = await getMyOrders();
                console.log("Fetched orders:", data);
                setOrders(data);
                setAllOrders(data);
            } catch (err) {
                setAlertData({
                    message: err.message || "Failed to load orders",
                    statusCode: err.status || 500,
                    id: Date.now()
                });
            } finally {
                setLoading(false);
            }
        }
        fetchOrders();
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
            <Navbar user={user} onLogout={logout} />
            <div className="my-orders-page">
                <div className="my-orders-container">
                    <div className="my-orders-header">
                        <h1>My Orders</h1>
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
                            <button onClick={() => setAlertData(null)}>&times;</button>
                        </div>
                    )}

                    {loading ? (
                        <div className="my-orders-loading">Loading orders...</div>
                    ) : orders.length === 0 ? (
                        <div className="my-orders-empty">
                            <p>You have no orders yet.</p>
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
                                        <div className="order-store-info">
                                            <img
                                                src={order.storeLogoUrl || "https://placehold.co/48x48/e2e8f0/718096?text=Store"}
                                                alt={order.storeName}
                                                className="store-logo"
                                                onError={(e) => {
                                                    e.target.src = "https://placehold.co/48x48/e2e8f0/718096?text=Store";
                                                }}
                                            />
                                            <p className="store-name">{order.storeName || "Store"}</p>
                                        </div>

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

