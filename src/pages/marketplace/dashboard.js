import { useState, useEffect } from "react";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import { useNavigate } from "react-router-dom";
import { getMyListings, getMyBids } from "./API/dashboardApi.js";
import { getMyOrders, getStoreOrders } from "./API/ordersApi.js";
import Navbar from "../../common/Navbar/Navbar.js";
import "./dashboard.style.css";

export default function MarketplaceDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [listings, setListings] = useState([]);
    const [bids, setBids] = useState([]);
    const [orders, setOrders] = useState([]);
    const [boughtOrders, setBoughtOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState("all");
    const [bidFilter, setBidFilter] = useState("all");
    const [orderFilter, setOrderFilter] = useState("all");
    const [boughtOrderFilter, setBoughtOrderFilter] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [orderIdSearch, setOrderIdSearch] = useState("");
    const [activeTab, setActiveTab] = useState("listings");

    useEffect(() => {
        if (!user) return;
        fetchData();
    }, [user, filter, bidFilter, orderFilter, boughtOrderFilter, activeTab]);

    async function fetchListings() {
        try {
            setLoading(true);
            setError(null);
            const listings = await getMyListings({ state: filter === "all" ? null : filter, searchTerm, sortBy: "newest" });
            console.log("Dashboard listings data:", listings);
            // Sort by CreatedAt descending (newest first)
            const sortedListings = listings.sort((a, b) => {
                const dateA = new Date(a.createdAt || a.CreatedAt);
                const dateB = new Date(b.createdAt || b.CreatedAt);
                return dateB - dateA;
            });
            setListings(sortedListings);
        } catch (err) {
            console.error("Failed to load listings:", err);
            setError(err.message || "Failed to load listings");
        } finally {
            setLoading(false);
        }
    }

    async function fetchBids() {
        try {
            setLoading(true);
            setError(null);
            const bids = await getMyBids({ searchTerm, listingState: bidFilter === "all" ? null : bidFilter, sortBy: "newest" });
            console.log("Dashboard bids data:", bids);
            // Sort by BidPlacedAt descending (newest first)
            const sortedBids = bids.sort((a, b) => {
                const dateA = new Date(a.bidPlacedAt || a.BidPlacedAt);
                const dateB = new Date(b.bidPlacedAt || b.BidPlacedAt);
                return dateB - dateA;
            });
            setBids(sortedBids);
        } catch (err) {
            console.error("Failed to load bids:", err);
            // For customers, bids endpoint should return empty, not error
            // Handle any error as empty bids since customers shouldn't have bids
            setBids([]);
            setError(null);
        } finally {
            setLoading(false);
        }
    }

    async function fetchOrders() {
        try {
            setLoading(true);
            setError(null);
            const orders = await getMyOrders(orderFilter === "all" ? null : orderFilter);
            console.log("Dashboard orders data:", orders);
            // Sort by OrderCreationDate descending (newest first)
            const sortedOrders = orders.sort((a, b) => {
                const dateA = new Date(a.orderCreationDate || a.OrderCreationDate);
                const dateB = new Date(b.orderCreationDate || b.OrderCreationDate);
                return dateB - dateA;
            });
            setOrders(sortedOrders);
        } catch (err) {
            console.error("Failed to load orders:", err);
            setError(err.message || "Failed to load orders");
        } finally {
            setLoading(false);
        }
    }

    async function fetchBoughtOrders() {
        try {
            setLoading(true);
            setError(null);
            const orders = await getStoreOrders(boughtOrderFilter === "all" ? null : boughtOrderFilter);
            console.log("Dashboard bought orders data:", orders);
            // Sort by OrderCreationDate descending (newest first)
            const sortedOrders = orders.sort((a, b) => {
                const dateA = new Date(a.orderCreationDate || a.OrderCreationDate);
                const dateB = new Date(b.orderCreationDate || b.OrderCreationDate);
                return dateB - dateA;
            });
            setBoughtOrders(sortedOrders);
        } catch (err) {
            console.error("Failed to load bought orders:", err);
            setError(err.message || "Failed to load bought orders");
        } finally {
            setLoading(false);
        }
    }

    async function fetchData() {
        if (activeTab === "listings") {
            await fetchListings();
        } else if (activeTab === "bids") {
            await fetchBids();
        } else if (activeTab === "orders") {
            await fetchOrders();
        } else if (activeTab === "bought-orders") {
            await fetchBoughtOrders();
        }
    }

    function handleListingClick(listingId) {
        navigate(`/refurbishment-market/${listingId}`);
    }

    function handleOrderClick(orderId) {
        navigate(`/refurbishment-market/orders/${orderId}`);
    }

    function handleSearch(e) {
        e.preventDefault();
        fetchData();
    }

    function handleOrderIdSearch(e) {
        e.preventDefault();
        if (orderIdSearch.trim()) {
            handleOrderClick(orderIdSearch.trim());
        }
    }

    if (loading) return <div className="dashboard-loading">Loading...</div>;
    if (error) return <div className="dashboard-error">{error}</div>;

    return (
        <>
            <Navbar user={user} onLogout={logout} />
            <div className="marketplace-dashboard">
                <div className="dashboard-header">
                    <h1>Marketplace Dashboard</h1>
                    <div className="dashboard-tabs">
                        <button 
                            className={`tab-btn ${activeTab === "listings" ? "active" : ""}`}
                            onClick={() => setActiveTab("listings")}
                        >
                            My Listings
                        </button>
                        {user?.role === "StoreOwner" && (
                            <button 
                                className={`tab-btn ${activeTab === "bids" ? "active" : ""}`}
                                onClick={() => setActiveTab("bids")}
                            >
                                My Bids
                            </button>
                        )}
                        <button 
                            className={`tab-btn ${activeTab === "orders" ? "active" : ""}`}
                            onClick={() => setActiveTab("orders")}
                        >
                            My Orders
                        </button>
                        {user?.role === "StoreOwner" && (
                            <button 
                                className={`tab-btn ${activeTab === "bought-orders" ? "active" : ""}`}
                                onClick={() => setActiveTab("bought-orders")}
                            >
                                Orders I Bought
                            </button>
                        )}
                    </div>
                </div>

                <div className="dashboard-controls">
                    <form onSubmit={handleSearch} className="dashboard-search-form">
                        <input
                            type="text"
                            placeholder={activeTab === "listings" ? "Search listings..." : activeTab === "bids" ? "Search bids..." : "Search orders..."}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="dashboard-search-input"
                        />
                        <button type="submit" className="dashboard-search-btn">Search</button>
                    </form>

                    <form onSubmit={handleOrderIdSearch} className="dashboard-order-search-form">
                        <input
                            type="text"
                            placeholder="Search by Order ID..."
                            value={orderIdSearch}
                            onChange={(e) => setOrderIdSearch(e.target.value)}
                            className="dashboard-search-input"
                        />
                        <button type="submit" className="dashboard-search-btn">Go to Order</button>
                    </form>

                    {activeTab === "listings" && (
                        <div className="dashboard-filters">
                            <button 
                                className={`filter-btn ${filter === "all" ? "active" : ""}`}
                                onClick={() => setFilter("all")}
                            >
                                All
                            </button>
                            <button 
                                className={`filter-btn ${filter === "Active" ? "active" : ""}`}
                                onClick={() => setFilter("Active")}
                            >
                                Active
                            </button>
                            <button 
                                className={`filter-btn ${filter === "Bidding" ? "active" : ""}`}
                                onClick={() => setFilter("Bidding")}
                            >
                                Bidding
                            </button>
                            <button 
                                className={`filter-btn ${filter === "Sold" ? "active" : ""}`}
                                onClick={() => setFilter("Sold")}
                            >
                                Sold
                            </button>
                        </div>
                    )}

                    {activeTab === "bids" && (
                        <div className="dashboard-filters">
                            <button 
                                className={`filter-btn ${bidFilter === "all" ? "active" : ""}`}
                                onClick={() => setBidFilter("all")}
                            >
                                All
                            </button>
                            <button 
                                className={`filter-btn ${bidFilter === "Bidding" ? "active" : ""}`}
                                onClick={() => setBidFilter("Bidding")}
                            >
                                Bidding
                            </button>
                            <button 
                                className={`filter-btn ${bidFilter === "Sold" ? "active" : ""}`}
                                onClick={() => setBidFilter("Sold")}
                            >
                                Sold
                            </button>
                        </div>
                    )}

                    {(activeTab === "orders" || activeTab === "bought-orders") && (
                        <div className="dashboard-filters">
                            <button 
                                className={`filter-btn ${(activeTab === "orders" ? orderFilter : boughtOrderFilter) === "all" ? "active" : ""}`}
                                onClick={() => activeTab === "orders" ? setOrderFilter("all") : setBoughtOrderFilter("all")}
                            >
                                All
                            </button>
                            <button 
                                className={`filter-btn ${(activeTab === "orders" ? orderFilter : boughtOrderFilter) === "PendingConfirmation" ? "active" : ""}`}
                                onClick={() => activeTab === "orders" ? setOrderFilter("PendingConfirmation") : setBoughtOrderFilter("PendingConfirmation")}
                            >
                                Pending Confirmation
                            </button>
                            <button 
                                className={`filter-btn ${(activeTab === "orders" ? orderFilter : boughtOrderFilter) === "AwaitingPaymentConfirmation" ? "active" : ""}`}
                                onClick={() => activeTab === "orders" ? setOrderFilter("AwaitingPaymentConfirmation") : setBoughtOrderFilter("AwaitingPaymentConfirmation")}
                            >
                                Awaiting Payment
                            </button>
                            <button 
                                className={`filter-btn ${(activeTab === "orders" ? orderFilter : boughtOrderFilter) === "AwaitingInspection" ? "active" : ""}`}
                                onClick={() => activeTab === "orders" ? setOrderFilter("AwaitingInspection") : setBoughtOrderFilter("AwaitingInspection")}
                            >
                                Awaiting Inspection
                            </button>
                            <button 
                                className={`filter-btn ${(activeTab === "orders" ? orderFilter : boughtOrderFilter) === "UnderInspection" ? "active" : ""}`}
                                onClick={() => activeTab === "orders" ? setOrderFilter("UnderInspection") : setBoughtOrderFilter("UnderInspection")}
                            >
                                Under Inspection
                            </button>
                            <button 
                                className={`filter-btn ${(activeTab === "orders" ? orderFilter : boughtOrderFilter) === "Completed" ? "active" : ""}`}
                                onClick={() => activeTab === "orders" ? setOrderFilter("Completed") : setBoughtOrderFilter("Completed")}
                            >
                                Completed
                            </button>
                            <button 
                                className={`filter-btn ${(activeTab === "orders" ? orderFilter : boughtOrderFilter) === "Cancelled" ? "active" : ""}`}
                                onClick={() => activeTab === "orders" ? setOrderFilter("Cancelled") : setBoughtOrderFilter("Cancelled")}
                            >
                                Cancelled
                            </button>
                        </div>
                    )}
                </div>

                {activeTab === "listings" ? (
                    listings.length === 0 ? (
                        <div className="dashboard-empty">
                            <p>No listings found.</p>
                        </div>
                    ) : (
                        <div className="dashboard-listings-grid">
                            {listings.map((listing) => (
                                <div 
                                    key={listing.id} 
                                    className="dashboard-listing-card"
                                    onClick={() => handleListingClick(listing.id)}
                                >
                                    <div className="dashboard-listing-image">
                                        <img 
                                            src={listing.primaryImageUrl || "https://placehold.co/400x300/e2e8f0/718096?text=No+Image"} 
                                            alt={listing.productName}
                                            onError={(e) => {
                                                e.target.src = "https://placehold.co/400x300/e2e8f0/718096?text=No+Image";
                                            }}
                                        />
                                    </div>
                                    <div className="dashboard-listing-info">
                                        <h3>{listing.productName}</h3>
                                        <p className="dashboard-listing-description">{listing.description}</p>
                                        <span className={`dashboard-listing-state state-${listing.listingState.toLowerCase()}`}>
                                            {listing.listingState}
                                        </span>
                                        <p className="dashboard-listing-bids">{listing.bidCount || 0} bids</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                ) : activeTab === "bids" ? (
                    bids.length === 0 ? (
                        <div className="dashboard-empty">
                            <p>No bids found.</p>
                        </div>
                    ) : (
                        <div className="dashboard-bids-grid">
                            {bids.map((bid) => (
                                <div 
                                    key={bid.bidId || bid.id} 
                                    className="dashboard-bid-card"
                                    onClick={() => handleListingClick(bid.listingId)}
                                >
                                    <div className="dashboard-bid-image">
                                        <img 
                                            src={bid.primaryImageUrl || "https://placehold.co/400x300/e2e8f0/718096?text=No+Image"} 
                                            alt={bid.productName}
                                            onError={(e) => {
                                                e.target.src = "https://placehold.co/400x300/e2e8f0/718096?text=No+Image";
                                            }}
                                        />
                                    </div>
                                    <div className="dashboard-bid-info">
                                        <h3>{bid.productName}</h3>
                                        <p className="dashboard-bid-amount">EGP {bid.bidAmount || bid.amount}</p>
                                        <div className="dashboard-bid-meta">
                                            <span className="dashboard-bid-seller">{bid.sellerUserName}</span>
                                            <span className="dashboard-bid-condition">{bid.productCondition}</span>
                                        </div>
                                        <div className="dashboard-bid-status">
                                            <span className={`dashboard-listing-state state-${bid.listingState?.toLowerCase()}`}>
                                                {bid.listingState}
                                            </span>
                                            {bid.isAccepted && (
                                                <span className="dashboard-bid-badge badge-accepted">Accepted</span>
                                            )}
                                            {bid.isWithdrawn && (
                                                <span className="dashboard-bid-badge badge-withdrawn">Withdrawn</span>
                                            )}
                                            {!bid.isAccepted && !bid.isWithdrawn && (
                                                <span className="dashboard-bid-badge badge-pending">Pending</span>
                                            )}
                                        </div>
                                        <div className="dashboard-bid-meta">
                                            <span className="dashboard-bid-count">{bid.totalBidCount || 0} total bids</span>
                                        </div>
                                        <p className="dashboard-bid-date">
                                            Bid placed: {new Date(bid.bidPlacedAt || bid.bidDate).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                ) : activeTab === "orders" ? (
                    orders.length === 0 ? (
                        <div className="dashboard-empty">
                            <p>No orders found.</p>
                        </div>
                    ) : (
                        <div className="dashboard-orders-grid">
                            {orders.map((order) => (
                                <div 
                                    key={order.id} 
                                    className="dashboard-order-card"
                                    onClick={() => handleOrderClick(order.id)}
                                >
                                    <div className="dashboard-order-image">
                                        <img 
                                            src={order.primaryImageUrl || "https://placehold.co/400x300/e2e8f0/718096?text=No+Image"} 
                                            alt={order.productName}
                                            onError={(e) => {
                                                e.target.src = "https://placehold.co/400x300/e2e8f0/718096?text=No+Image";
                                            }}
                                        />
                                    </div>
                                    <div className="dashboard-order-info">
                                        <h3>{order.productName}</h3>
                                        <p className="dashboard-order-id">Order ID: {order.id}</p>
                                        <p className="dashboard-order-amount">EGP {order.totalAmount}</p>
                                        <span className={`dashboard-order-state state-${order.orderState?.toLowerCase()}`}>
                                            {order.orderState}
                                        </span>
                                        <p className="dashboard-order-date">
                                            {new Date(order.orderCreationDate || order.OrderCreationDate).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                ) : (
                    boughtOrders.length === 0 ? (
                        <div className="dashboard-empty">
                            <p>No bought orders found.</p>
                        </div>
                    ) : (
                        <div className="dashboard-orders-grid">
                            {boughtOrders.map((order) => (
                                <div 
                                    key={order.id} 
                                    className="dashboard-order-card"
                                    onClick={() => handleOrderClick(order.id)}
                                >
                                    <div className="dashboard-order-image">
                                        <img 
                                            src={order.primaryImageUrl || "https://placehold.co/400x300/e2e8f0/718096?text=No+Image"} 
                                            alt={order.productName}
                                            onError={(e) => {
                                                e.target.src = "https://placehold.co/400x300/e2e8f0/718096?text=No+Image";
                                            }}
                                        />
                                    </div>
                                    <div className="dashboard-order-info">
                                        <h3>{order.productName}</h3>
                                        <p className="dashboard-order-id">Order ID: {order.id}</p>
                                        <p className="dashboard-order-amount">EGP {order.totalAmount}</p>
                                        <span className={`dashboard-order-state state-${order.orderState?.toLowerCase()}`}>
                                            {order.orderState}
                                        </span>
                                        <p className="dashboard-order-date">
                                            {new Date(order.orderCreationDate || order.OrderCreationDate).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                )}
            </div>
        </>
    );
}
