import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../../common/Navbar/Navbar.js";
import {
  getOrderById,
  acceptOrder,
  rejectOrder,
  cancelOrder,
  completeOrder,
  confirmOrder
} from "../cart-page/API/ordersApi.js";
import { getStoreLocations } from "../store-page/API/storePageService.js";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import Alert from "../../common/alert/Alert.js";
import "./OrderDetail.style.css";

export default function OrderDetail() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  // State
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [customerAddress, setCustomerAddress] = useState(null);
  const [alertData, setAlertData] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  
  // Store owner specific state
  const [storeLocations, setStoreLocations] = useState([]);
  const [selectedLocationIndex, setSelectedLocationIndex] = useState(0);
  const [showAcceptModal, setShowAcceptModal] = useState(false);

  // Check if user is store owner or super admin
  const isStoreOwner = user?.role === "StoreOwner" || user?.role === "SuperAdmin";

  // Helper function to reverse geocode lat/long
  const reverseGeocode = async (latitude, longitude) => {
    if (!latitude || !longitude) return;
    fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
    )
      .then((response) => response.json())
      .then((data) => {
        if (data.display_name) {
          setCustomerAddress(data.display_name);
        }
      })
      .catch((err) => {
        console.error("Failed to reverse geocode:", err);
      });
  };

  // Customer actions
  const handleConfirmOrder = async () => {
    if (!order?.id) return;
    setActionLoading(true);
    try {
      const result = await confirmOrder(order.id);
      if (result.payment?.paymentUrl) {
        window.open(result.payment.paymentUrl, "_blank");
      }
      const refreshedOrder = await getOrderById(order.id);
      setOrder(refreshedOrder);
      setAlertData({
        message: result.payment?.paymentUrl ? "Redirecting to payment..." : "Order confirmed successfully!",
        statusCode: 200,
        id: Date.now()
      });
    } catch (err) {
      setAlertData({
        message: err.message || "Failed to confirm order",
        statusCode: err.status || 500,
        id: Date.now()
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    setActionLoading(true);
    try {
      await cancelOrder(order.id);
      const refreshedOrder = await getOrderById(order.id);
      setOrder(refreshedOrder);
      setAlertData({
        message: "Order cancelled successfully!",
        statusCode: 200,
        id: Date.now()
      });
    } catch (err) {
      setAlertData({
        message: err.message || "Failed to cancel order",
        statusCode: err.status || 500,
        id: Date.now()
      });
    } finally {
      setActionLoading(false);
    }
  };

  // Store owner actions
  const handleAcceptOrder = async (selectedLocation) => {
    if (!order?.id) return;
    console.log("Accepting order with location:", selectedLocation);
    setActionLoading(true);
    try {
      const lat = selectedLocation.latitude || selectedLocation.Latitude;
      const long = selectedLocation.longitude || selectedLocation.Longitude;
      const request = {
        PickupLatitude: lat,
        PickupLongitude: long,
        pickupLatitude: lat,
        pickupLongitude: long,
        Latitude: lat,
        Longitude: long,
        latitude: lat,
        longitude: long
      };
      await acceptOrder(order.id, request);
      setShowAcceptModal(false);
      const refreshedOrder = await getOrderById(order.id);
      setOrder(refreshedOrder);
      setAlertData({
        message: "Order accepted successfully!",
        statusCode: 200,
        id: Date.now()
      });
    } catch (err) {
      setAlertData({
        message: err.message || "Failed to accept order",
        statusCode: err.status || 500,
        id: Date.now()
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectOrder = async () => {
    if (!window.confirm("Are you sure you want to reject this order?")) return;
    setActionLoading(true);
    try {
      await rejectOrder(order.id);
      const refreshedOrder = await getOrderById(order.id);
      setOrder(refreshedOrder);
      setAlertData({
        message: "Order rejected successfully!",
        statusCode: 200,
        id: Date.now()
      });
    } catch (err) {
      setAlertData({
        message: err.message || "Failed to reject order",
        statusCode: err.status || 500,
        id: Date.now()
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompleteOrder = async () => {
    if (!window.confirm("Are you sure you want to mark this order as completed?")) return;
    setActionLoading(true);
    try {
      await completeOrder(order.id);
      const refreshedOrder = await getOrderById(order.id);
      setOrder(refreshedOrder);
      setAlertData({
        message: "Order marked as completed!",
        statusCode: 200,
        id: Date.now()
      });
    } catch (err) {
      setAlertData({
        message: err.message || "Failed to complete order",
        statusCode: err.status || 500,
        id: Date.now()
      });
    } finally {
      setActionLoading(false);
    }
  };

  // Fetch order and store locations
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getOrderById(orderId);
        console.log("Fetched full order object:", JSON.stringify(data, null, 2));
        setOrder(data);
        
        // Reverse geocode customer location
        const lat = data.latitude || data.Latitude;
        const long = data.longitude || data.Longitude;
        if (lat && long) {
          reverseGeocode(lat, long);
        }

        // If store owner and order is pending, fetch store locations
        if (isStoreOwner && data.orderState === "Pending" && data.storeId) {
          try {
            const locations = await getStoreLocations(data.storeId);
            setStoreLocations(locations);
          } catch (err) {
            console.error("Failed to load store locations:", err);
          }
        }
      } catch (err) {
        setError(err.message || "Failed to load order");
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchData();
    }
  }, [orderId, isStoreOwner]);

  return (
    <>
      <Navbar user={user} onLogout={logout} />
      <div className="order-detail-page">
        <div className="order-detail-container">
          <div className="order-detail-header">
            <button onClick={() => navigate(-1)} className="back-btn">
              ← Back
            </button>
            <h1>Order Details</h1>
          </div>

          {alertData && (
            <Alert key={alertData.id} message={alertData.message} statusCode={alertData.statusCode} />
          )}

          {loading ? (
            <div className="order-detail-loading">Loading...</div>
          ) : error || !order ? (
            <div className="order-detail-error">{error || "Order not found"}</div>
          ) : (
            <>
              <div className="order-detail-section">
                <h2>Order Information</h2>
                <div className="order-detail-grid">
                  <div className="order-detail-item">
                    <label>Order ID</label>
                    <span className="order-detail-value order-id">{order.id}</span>
                  </div>
                  <div className="order-detail-item">
                    <label>Order State</label>
                    <span className={`order-detail-value order-state state-${order.orderState?.toLowerCase()}`}>
                      {order.orderState}
                    </span>
                  </div>
                  <div className="order-detail-item">
                    <label>Created Date</label>
                    <span className="order-detail-value">
                      {new Date(order.orderDate || order.OrderCreationDate).toLocaleString()}
                    </span>
                  </div>
                  {order.customerName && (
                    <div className="order-detail-item">
                      <label>Customer Name</label>
                      <span className="order-detail-value">{order.customerName}</span>
                    </div>
                  )}
                  {order.customerPhoneNumber && (
                    <div className="order-detail-item">
                      <label>Customer Phone</label>
                      <span className="order-detail-value">{order.customerPhoneNumber}</span>
                    </div>
                  )}
                  {order.paymentMethod && (
                    <div className="order-detail-item">
                      <label>Payment Method</label>
                      <span className="order-detail-value">{order.paymentMethod}</span>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Customer Location */}
              {(order.latitude || order.Latitude) && (order.longitude || order.Longitude) && (
                <div className="order-detail-section">
                  <h2>Delivery Location</h2>
                  <div className="customer-location">
                    {customerAddress && (
                      <p className="address-text">{customerAddress}</p>
                    )}
                    <p className="coords-text">
                      Latitude: {order.latitude || order.Latitude}
                      <br />
                      Longitude: {order.longitude || order.Longitude}
                    </p>
                  </div>
                </div>
              )}

              <div className="order-detail-section">
                <h2>Store Information</h2>
                <div className="order-store-info">
                  {order.storeLogoUrl && (
                    <img
                      src={order.storeLogoUrl}
                      alt={order.storeName}
                      className="store-logo"
                      onError={(e) => {
                        e.target.src = "https://placehold.co/48x48/e2e8f0/718096?text=Store";
                      }}
                    />
                  )}
                  <div className="store-details">
                    <h3 className="store-name">{order.storeName || "Store"}</h3>
                  </div>
                </div>
              </div>

              <div className="order-detail-section">
                <h2>Order Items</h2>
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
                        <p className="item-quantity">Quantity: {item.quantity}</p>
                        <p className="item-price">
                          EGP {item.unitPrice?.toFixed(2)} x {item.quantity} = EGP {(item.unitPrice * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="order-detail-section">
                <h2>Payment Information</h2>
                <div className="order-summary">
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>EGP {order.subTotal?.toFixed(2) || "0.00"}</span>
                  </div>
                  <div className="summary-row">
                    <span>Delivery Fee</span>
                    <span>EGP {order.deliveryFee?.toFixed(2) || "0.00"}</span>
                  </div>
                  <div className="summary-row total">
                    <span>Total</span>
                    <span>EGP {order.totalAmount?.toFixed(2) || "0.00"}</span>
                  </div>
                </div>
              </div>

              {order.estimatedDeliveryDate && (
                <div className="order-detail-section">
                  <h2>Delivery Information</h2>
                  <div className="order-detail-grid">
                    <div className="order-detail-item">
                      <label>Estimated Delivery Date</label>
                      <span className="order-detail-value">{order.estimatedDeliveryDate}</span>
                    </div>
                  </div>
                </div>
              )}

              {(order.deliveryProviderReference || order.DeliveryProviderReference) && (
                <div className="order-detail-section">
                  <h2>Provider Information</h2>
                  <div className="order-detail-grid">
                    <div className="order-detail-item">
                      <label>Delivery Provider Reference</label>
                      <span className="order-detail-value">{order.deliveryProviderReference || order.DeliveryProviderReference}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div className="order-detail-section">
                <div className="order-detail-actions">
                  {/* Customer actions */}
                  {!isStoreOwner && order.orderState === "Accepted" && (
                    <button
                      onClick={handleConfirmOrder}
                      disabled={actionLoading}
                      className="btn-primary"
                    >
                      {actionLoading ? "Confirming..." : "Confirm Order"}
                    </button>
                  )}
                  {!isStoreOwner &&
                    order.orderState !== "Cancelled" &&
                    order.orderState !== "Completed" &&
                    order.orderState !== "Accepted" &&
                    order.orderState !== "Confirmed" && (
                      <button
                        onClick={handleCancelOrder}
                        disabled={actionLoading}
                        className="btn-danger"
                      >
                        {actionLoading ? "Cancelling..." : "Cancel Order"}
                      </button>
                    )}
                  
                  {/* Store owner actions */}
                  {isStoreOwner && order.orderState === "Pending" && (
                    <>
                      <button
                        onClick={() => setShowAcceptModal(true)}
                        disabled={actionLoading}
                        className="btn-primary"
                      >
                        {actionLoading ? "Processing..." : "Accept Order"}
                      </button>
                      <button
                        onClick={handleRejectOrder}
                        disabled={actionLoading}
                        className="btn-danger"
                      >
                        {actionLoading ? "Processing..." : "Reject Order"}
                      </button>
                    </>
                  )}
                  {isStoreOwner && order.orderState === "Confirmed" && (
                    <button
                      onClick={handleCompleteOrder}
                      disabled={actionLoading}
                      className="btn-primary"
                    >
                      {actionLoading ? "Processing..." : "Mark as Completed"}
                    </button>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Accept Order Modal */}
          {showAcceptModal && (
            <div className="modal-overlay" onClick={() => setShowAcceptModal(false)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h2>Accept Order</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const selectedLocation = storeLocations[selectedLocationIndex];
                    handleAcceptOrder(selectedLocation);
                  }}
                >
                  <div className="form-group">
                    <label htmlFor="location">Select Store Location</label>
                    <select
                      id="location"
                      name="location"
                      value={selectedLocationIndex}
                      onChange={(e) => setSelectedLocationIndex(parseInt(e.target.value))}
                      required
                    >
                      {storeLocations.map((loc, idx) => (
                        <option key={idx} value={idx}>
                          {loc.fullAddress || loc.FullAddress || `Location ${idx + 1}`}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="modal-actions">
                    <button type="button" onClick={() => setShowAcceptModal(false)} className="btn-secondary">Cancel</button>
                    <button type="submit" className="btn-primary">Accept</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
