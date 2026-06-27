import { useState, useEffect } from "react";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import { useNavigate, useParams } from "react-router-dom";
import {
    getOrderById,
    customerConfirmOrder,
    storeOwnerSubmitInfo,
    storeOwnerConfirmOrder,
    approveInspection,
    rejectInspection,
    cancelOrder,
    getStoreLocations
} from "./API/ordersApi.js";
import { GetUserAddressesApi, GetPhoneNumberApi } from "../../pages/profile/profileApi/profileApi.js";
import Navbar from "../../common/Navbar/Navbar.js";
import { LocationPicker } from "../store-application/components/location-picker.js";
import "./orderDetail.style.css";

export default function OrderDetail() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { orderId } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [actionError, setActionError] = useState(null);
    const [actionSuccess, setActionSuccess] = useState(null);
    const [showCustomerConfirmForm, setShowCustomerConfirmForm] = useState(false);
    const [showStoreOwnerInfoForm, setShowStoreOwnerInfoForm] = useState(false);
    const [showRejectInspectionForm, setShowRejectInspectionForm] = useState(false);
    const [paymentUrls, setPaymentUrls] = useState(null);
    const [showLocationPicker, setShowLocationPicker] = useState(false);
    const [locationPickerMode, setLocationPickerMode] = useState(""); // "pickup" or "dropoff"
    const [userAddresses, setUserAddresses] = useState([]);
    const [userPhoneNumber, setUserPhoneNumber] = useState("");
    const [selectedAddressIndex, setSelectedAddressIndex] = useState("");
    const [selectedStoreLocationIndex, setSelectedStoreLocationIndex] = useState("");
    const [pickupAddressDisplay, setPickupAddressDisplay] = useState("");
    const [dropoffAddressDisplay, setDropoffAddressDisplay] = useState("");
    const [storeLocations, setStoreLocations] = useState([]);

    // Customer confirm form state
    const [customerForm, setCustomerForm] = useState({
        pickupLatitude: "",
        pickupLongitude: "",
        pickupAddress: "",
        phoneNumber: "",
        customerPayoutAccountIdentifier: "",
        customerPayoutName: "",
        customerPayoutNationalId: "",
        customerPayoutBankCode: "",
    });

    // Store owner info form state
    const [storeOwnerForm, setStoreOwnerForm] = useState({
        dropoffLatitude: "",
        dropoffLongitude: "",
        dropoffAddress: "",
        phoneNumber: "",
    });

    // Rejection reason
    const [rejectionReason, setRejectionReason] = useState("");

    useEffect(() => {
        async function fetchOrder() {
            try {
                setLoading(true);
                setError(null);
                const data = await getOrderById(orderId);
                console.log("Order detail data:", data);
                setOrder(data);
            } catch (err) {
                console.error("Failed to load order:", err);
                setError(err.message || "Order not found");
            } finally {
                setLoading(false);
            }
        }
        if (orderId) {
            fetchOrder();
        }
    }, [orderId]);

    // Reverse geocode delivery coordinates when order is loaded
    useEffect(() => {
        async function reverseGeocodeCoordinates() {
            if (!order) return;

            if (order.pickupLatitude && order.pickupLongitude) {
                try {
                    const geoRes = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${order.pickupLatitude}&lon=${order.pickupLongitude}`
                    );
                    const geoData = await geoRes.json();
                    setPickupAddressDisplay(geoData.display_name || `${order.pickupLatitude}, ${order.pickupLongitude}`);
                } catch (err) {
                    console.error("Failed to reverse geocode pickup:", err);
                    setPickupAddressDisplay(`${order.pickupLatitude}, ${order.pickupLongitude}`);
                }
            }
            if (order.dropoffLatitude && order.dropoffLongitude) {
                try {
                    const geoRes = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${order.dropoffLatitude}&lon=${order.dropoffLongitude}`
                    );
                    const geoData = await geoRes.json();
                    setDropoffAddressDisplay(geoData.display_name || `${order.dropoffLatitude}, ${order.dropoffLongitude}`);
                } catch (err) {
                    console.error("Failed to reverse geocode dropoff:", err);
                    setDropoffAddressDisplay(`${order.dropoffLatitude}, ${order.dropoffLongitude}`);
                }
            }
        }
        reverseGeocodeCoordinates();
    }, [order]);

    useEffect(() => {
        async function fetchUserData() {
            try {
                // Fetch user phone number first
                const phoneRes = await GetPhoneNumberApi();
                console.log("Phone response status:", phoneRes.status);
                if (phoneRes.ok) {
                    try {
                        const phoneText = await phoneRes.text();
                        console.log("Phone response text:", phoneText);
                        let phoneData;
                        try {
                            phoneData = JSON.parse(phoneText);
                        } catch (e) {
                            console.warn("Phone response is not JSON, using text directly");
                            phoneData = { phoneNumber: phoneText };
                        }
                        console.log("Phone data:", phoneData);
                        const phone = phoneData.data?.phoneNumber || phoneData.phoneNumber || phoneData.PhoneNumber || phoneText || "";
                        console.log("Extracted phone:", phone);
                        setUserPhoneNumber(phone);
                        setCustomerForm(prev => ({ ...prev, phoneNumber: phone }));
                        setStoreOwnerForm(prev => ({ ...prev, phoneNumber: phone }));
                        console.log("Phone set in customerForm:", phone);
                    } catch (jsonErr) {
                        console.warn("Failed to parse phone JSON:", jsonErr);
                    }
                } else {
                    console.warn("Failed to fetch phone number:", phoneRes.status);
                }

                // Fetch user addresses
                const addressesRes = await GetUserAddressesApi();
                console.log("Addresses response status:", addressesRes.status);
                if (addressesRes.ok) {
                    try {
                        const addressesData = await addressesRes.json();
                        const addresses = addressesData.data || addressesData || [];
                        console.log("Fetched addresses:", addresses);
                        console.log("First address object:", addresses[0]);
                        setUserAddresses(addresses);

                        // Auto-select default address if available, otherwise select first address
                        const defaultAddressIndex = addresses.findIndex(addr => addr.isDefault || addr.IsDefault);
                        console.log("Default address index:", defaultAddressIndex);
                        const addressToSelectIndex = defaultAddressIndex !== -1 ? defaultAddressIndex : 0;

                        if (addresses.length > 0) {
                            setSelectedAddressIndex(addressToSelectIndex.toString());
                            const addressToSelect = addresses[addressToSelectIndex];
                            console.log("Selected address:", addressToSelect);

                            // Use reverse geocoding if fullAddress is not available
                            let addressText = addressToSelect.fullAddress || "";
                            if (!addressText && addressToSelect.latitude && addressToSelect.longitude) {
                                try {
                                    const geoRes = await fetch(
                                        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${addressToSelect.latitude}&lon=${addressToSelect.longitude}`
                                    );
                                    const geoData = await geoRes.json();
                                    addressText = geoData.display_name || "";
                                    console.log("Reverse geocoded address:", addressText);
                                } catch (geoErr) {
                                    console.error("Failed to reverse geocode:", geoErr);
                                }
                            }

                            // Explicitly set pickup location from selected address
                            setCustomerForm(prev => ({
                                ...prev,
                                pickupLatitude: addressToSelect.latitude?.toString() || "",
                                pickupLongitude: addressToSelect.longitude?.toString() || "",
                                pickupAddress: addressText,
                            }));
                        }
                    } catch (jsonErr) {
                        console.warn("Failed to parse addresses JSON:", jsonErr);
                    }
                } else {
                    console.warn("Failed to fetch addresses:", addressesRes.status);
                }
            } catch (err) {
                console.error("Failed to fetch user data:", err);
            }
        }
        fetchUserData();
    }, []);

    // Fetch store locations for store owners
    useEffect(() => {
        async function fetchStoreLocations() {
            if (user?.role === "StoreOwner" && order?.buyerStoreId) {
                try {
                    const locations = await getStoreLocations(order.buyerStoreId);
                    setStoreLocations(locations || []);

                    if (locations && locations.length > 0) {
                        setSelectedStoreLocationIndex("0");
                        const loc = locations[0];
                        setStoreOwnerForm(prev => ({
                            ...prev,
                            dropoffLatitude: loc.latitude?.toString() || "",
                            dropoffLongitude: loc.longitude?.toString() || "",
                            dropoffAddress: loc.fullAddress || "",
                        }));
                    }
                } catch (err) {
                    console.error("Failed to fetch store locations:", err);
                }
            }
        }
        fetchStoreLocations();
    }, [user, order]);

    const handleCustomerConfirm = async (e) => {
        e.preventDefault();
        console.log("handleCustomerConfirm called");
        console.log("Current customerForm state:", customerForm);

        // Validate location is selected
        if (!customerForm.pickupLatitude || !customerForm.pickupLongitude) {
            setActionError("Please select a pickup location from your addresses or by clicking 'Select on Map'");
            return;
        }

        setActionError(null);
        setActionLoading(true);
        try {
            // Convert field names to match backend PascalCase format
            const dataToSend = {
                PickupLatitude: parseFloat(customerForm.pickupLatitude),
                PickupLongitude: parseFloat(customerForm.pickupLongitude),
                PhoneNumber: customerForm.phoneNumber,
                CustomerPayoutAccountIdentifier: customerForm.customerPayoutAccountIdentifier,
                CustomerPayoutName: customerForm.customerPayoutName,
                CustomerPayoutNationalId: customerForm.customerPayoutNationalId,
                CustomerPayoutBankCode: customerForm.customerPayoutBankCode,
            };
            console.log("Data to send after conversion:", dataToSend);
            await customerConfirmOrder(orderId, dataToSend);
            setActionSuccess("Order confirmed successfully!");
            setShowCustomerConfirmForm(false);
            // Refresh order data
            const data = await getOrderById(orderId);
            setOrder(data);
        } catch (err) {
            console.error("Failed to confirm order:", err);
            setActionError(err.message || "Failed to confirm order");
        } finally {
            setActionLoading(false);
        }
    };

    const handleStoreOwnerSubmitInfo = async (e) => {
        e.preventDefault();
        setActionLoading(true);
        setActionError(null);
        try {
            console.log("Submitting store owner form:", storeOwnerForm);
            // Convert coordinates to decimal numbers for backend
            const dataToSend = {
                ...storeOwnerForm,
                dropoffLatitude: parseFloat(storeOwnerForm.dropoffLatitude),
                dropoffLongitude: parseFloat(storeOwnerForm.dropoffLongitude),
            };
            const result = await storeOwnerSubmitInfo(orderId, dataToSend);
            setActionSuccess("Info submitted successfully! Delivery fee: " + (result.deliveryFee || "N/A"));
            setShowStoreOwnerInfoForm(false);
            // Refresh order data
            const data = await getOrderById(orderId);
            setOrder(data);
        } catch (err) {
            console.error("Failed to submit store owner info:", err);
            setActionError(err.message || "Failed to submit info");
        } finally {
            setActionLoading(false);
        }
    };

    const handleStoreOwnerConfirm = async () => {
        setActionLoading(true);
        setActionError(null);
        setActionSuccess(null);
        try {
            const result = await storeOwnerConfirmOrder(orderId);
            setPaymentUrls(result);
            setActionSuccess("Order confirmed! Payment links generated.");
            // Refresh order data
            const data = await getOrderById(orderId);
            setOrder(data);
        } catch (err) {
            setActionError(err.message || "Failed to confirm order");
        } finally {
            setActionLoading(false);
        }
    };

    const handleApproveInspection = async () => {
        setActionLoading(true);
        try {
            await approveInspection(orderId);
            setActionSuccess("Inspection approved successfully!");
            // Refresh order data
            const data = await getOrderById(orderId);
            setOrder(data);
        } catch (err) {
            setActionError(err.message || "Failed to approve inspection");
        } finally {
            setActionLoading(false);
        }
    };

    const handleRejectInspection = async (e) => {
        e.preventDefault();
        setActionError(null);
        setActionLoading(true);
        try {
            await rejectInspection(orderId, rejectionReason);
            setActionSuccess("Inspection rejected successfully!");
            setShowRejectInspectionForm(false);
            setRejectionReason("");
            // Refresh order data
            const data = await getOrderById(orderId);
            setOrder(data);
        } catch (err) {
            setActionError(err.message || "Failed to reject inspection");
        } finally {
            setActionLoading(false);
        }
    };

    const handleCancelOrder = async () => {
        if (!window.confirm("Are you sure you want to cancel this order?")) return;
        setActionLoading(true);
        try {
            await cancelOrder(orderId);
            setActionSuccess("Order cancelled successfully!");
            // Refresh order data
            const data = await getOrderById(orderId);
            setOrder(data);
        } catch (err) {
            setActionError(err.message || "Failed to cancel order");
        } finally {
            setActionLoading(false);
        }
    };

    const handleLocationSelect = (locationData) => {
        if (locationPickerMode === "pickup") {
            setCustomerForm({
                ...customerForm,
                pickupLatitude: locationData.latitude.toString(),
                pickupLongitude: locationData.longitude.toString(),
                pickupAddress: locationData.fullAddress || "",
            });
        } else if (locationPickerMode === "dropoff") {
            setStoreOwnerForm({
                ...storeOwnerForm,
                dropoffLatitude: locationData.latitude.toString(),
                dropoffLongitude: locationData.longitude.toString(),
                dropoffAddress: locationData.fullAddress || "",
            });
        }
        setShowLocationPicker(false);
    };

    const handleAddressSelect = (address, index = null) => {
        if (locationPickerMode === "pickup") {
            setCustomerForm({
                ...customerForm,
                pickupLatitude: address.latitude?.toString() || "",
                pickupLongitude: address.longitude?.toString() || "",
                pickupAddress: address.fullAddress || "",
            });
        } else if (locationPickerMode === "dropoff") {
            setStoreOwnerForm({
                ...storeOwnerForm,
                dropoffLatitude: address.latitude?.toString() || "",
                dropoffLongitude: address.longitude?.toString() || "",
                dropoffAddress: address.fullAddress || "",
            });
        }
        if (index !== null) {
            setSelectedAddressIndex(index.toString());
        }
    };

    return (
        <>
            <Navbar user={user} onLogout={logout} />
            <div className="order-detail-page">
                {loading ? (
                    <div className="order-detail-loading">Loading...</div>
                ) : error || !order ? (
                    <div className="order-detail-error">{error || "Order not found"}</div>
                ) : (
                    <>
                        <div className="order-detail-header">
                            <button onClick={() => navigate("/refurbishment-market/dashboard")} className="back-btn">
                                ← Back to Dashboard
                            </button>
                            <h1>Order Details</h1>
                        </div>

                        <div className="order-detail-content">
                            {actionError && (
                                <div className="form-validation-error" style={{ marginBottom: "16px" }}>
                                    {actionError}
                                </div>
                            )}
                            {actionSuccess && (
                                <div className="form-validation-success" style={{ marginBottom: "16px" }}>
                                    {actionSuccess}
                                </div>
                            )}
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
                                            {new Date(order.orderCreationDate || order.OrderCreationDate).toLocaleString()}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="order-detail-section">
                                <h2>Product Information</h2>
                                <div className="order-product-card">
                                    <div className="order-product-image">
                                        <img
                                            src={order.primaryImageUrl || "https://placehold.co/400x300/e2e8f0/718096?text=No+Image"}
                                            alt={order.productName}
                                            onError={(e) => {
                                                e.target.src = "https://placehold.co/400x300/e2e8f0/718096?text=No+Image";
                                            }}
                                        />
                                    </div>
                                    <div className="order-product-info">
                                        <h3>{order.productName}</h3>
                                        <p className="order-product-condition">Condition: {order.productCondition}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="order-detail-section">
                                <h2>Payment Information</h2>
                                <div className="order-detail-grid">
                                    <div className="order-detail-item">
                                        <label>Bid Amount</label>
                                        <span className="order-detail-value">EGP {order.bidAmount}</span>
                                    </div>
                                    <div className="order-detail-item">
                                        <label>Delivery Fee</label>
                                        <span className="order-detail-value">EGP {order.deliveryFee}</span>
                                    </div>
                                    <div className="order-detail-item">
                                        <label>Total Amount</label>
                                        <span className="order-detail-value total-amount">EGP {order.totalAmount}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="order-detail-section">
                                <h2>Confirmation Status</h2>
                                <div className="order-detail-grid">
                                    <div className="order-detail-item">
                                        <label>Customer Confirmed</label>
                                        <span className={`order-detail-value ${order.isCustomerConfirmed ? "confirmed" : "pending"}`}>
                                            {order.isCustomerConfirmed ? "✓ Yes" : "✗ No"}
                                        </span>
                                    </div>
                                    <div className="order-detail-item">
                                        <label>Store Owner Info Submitted</label>
                                        <span className={`order-detail-value ${order.isStoreOwnerInfoSubmitted ? "confirmed" : "pending"}`}>
                                            {order.isStoreOwnerInfoSubmitted ? "✓ Yes" : "✗ No"}
                                        </span>
                                    </div>
                                    <div className="order-detail-item">
                                        <label>Store Owner Confirmed</label>
                                        <span className={`order-detail-value ${order.isStoreOwnerConfirmed ? "confirmed" : "pending"}`}>
                                            {order.isStoreOwnerConfirmed ? "✓ Yes" : "✗ No"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {order.rejectionReason && (
                                <div className="order-detail-section">
                                    <h2>Rejection Reason</h2>
                                    <p className="order-rejection-reason">{order.rejectionReason}</p>
                                </div>
                            )}

                            <div className="order-detail-section">
                                <h2>Contact Information</h2>
                                <div className="order-detail-grid">
                                    {order.customerPhoneNumber && (
                                        <div className="order-detail-item">
                                            <label>Customer Phone</label>
                                            <span className="order-detail-value">{order.customerPhoneNumber}</span>
                                        </div>
                                    )}
                                    {order.storeOwnerPhoneNumber && (
                                        <div className="order-detail-item">
                                            <label>Store Owner Phone</label>
                                            <span className="order-detail-value">{order.storeOwnerPhoneNumber}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="order-detail-section">
                                <h2>Parties Information</h2>
                                <div className="order-detail-grid">
                                    <div className="order-detail-item">
                                        <label>Seller</label>
                                        <span className="order-detail-value">
                                            {order.sellerName || "N/A"}
                                        </span>
                                    </div>
                                    <div className="order-detail-item">
                                        <label>Buyer Store</label>
                                        <span className="order-detail-value">
                                            {order.buyerStoreName || "N/A"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="order-detail-section">
                                <h2>Delivery Information</h2>
                                <div className="order-detail-grid">
                                    {order.pickupLatitude && order.pickupLongitude && (
                                        <div className="order-detail-item">
                                            <label>Pickup Location</label>
                                            <span className="order-detail-value">
                                                {pickupAddressDisplay || `${order.pickupLatitude}, ${order.pickupLongitude}`}
                                            </span>
                                        </div>
                                    )}
                                    {order.dropoffLatitude && order.dropoffLongitude && (
                                        <div className="order-detail-item">
                                            <label>Dropoff Location</label>
                                            <span className="order-detail-value">
                                                {dropoffAddressDisplay || `${order.dropoffLatitude}, ${order.dropoffLongitude}`}
                                            </span>
                                        </div>
                                    )}
                                    {order.estimatedDeliveryDate && (
                                        <div className="order-detail-item">
                                            <label>Estimated Delivery</label>
                                            <span className="order-detail-value">{order.estimatedDeliveryDate}</span>
                                        </div>
                                    )}
                                    {order.deliveryProviderReference && (
                                        <div className="order-detail-item">
                                            <label>Delivery Reference</label>
                                            <span className="order-detail-value">{order.deliveryProviderReference}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {order.inspectionStartDate && (
                                <div className="order-detail-section">
                                    <h2>Inspection Information</h2>
                                    <div className="order-detail-grid">
                                        <div className="order-detail-item">
                                            <label>Inspection Start</label>
                                            <span className="order-detail-value">
                                                {new Date(order.inspectionStartDate).toLocaleString()}
                                            </span>
                                        </div>
                                        {order.inspectionEndDate && (
                                            <div className="order-detail-item">
                                                <label>Inspection End</label>
                                                <span className="order-detail-value">
                                                    {new Date(order.inspectionEndDate).toLocaleString()}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Actions Section */}
                        <div className="order-detail-section">
                            <h2>Actions</h2>

                            {/* Customer Actions */}
                            {user?.role !== "StoreOwner" && !order.isCustomerConfirmed && order.orderState !== "Cancelled" && order.orderState !== "Completed" && (
                                <div className="order-actions">
                                    <button
                                        onClick={() => setShowCustomerConfirmForm(!showCustomerConfirmForm)}
                                        className="action-btn primary"
                                        disabled={actionLoading}
                                    >
                                        Confirm Order
                                    </button>
                                </div>
                            )}

                            {/* Store Owner Actions */}
                            {user?.role === "StoreOwner" && order.orderState !== "Cancelled" && order.orderState !== "Completed" && (
                                <div className="order-actions">
                                    {!order.isStoreOwnerInfoSubmitted && order.isCustomerConfirmed && (
                                        <button
                                            onClick={() => setShowStoreOwnerInfoForm(!showStoreOwnerInfoForm)}
                                            className="action-btn primary"
                                            disabled={actionLoading}
                                        >
                                            Submit Store Info
                                        </button>
                                    )}
                                    {order.isStoreOwnerInfoSubmitted && !order.isStoreOwnerConfirmed && order.orderState !== "AwaitingPaymentConfirmation" && (
                                        <button
                                            onClick={handleStoreOwnerConfirm}
                                            className="action-btn primary"
                                            disabled={actionLoading}
                                        >
                                            Confirm Order
                                        </button>
                                    )}
                                    {order.orderState === "AwaitingPaymentConfirmation" && (
                                        <button 
                                            onClick={handleStoreOwnerConfirm}
                                            className="action-btn success"
                                            disabled={actionLoading}
                                        >
                                            {actionLoading ? "Regenerating..." : "Regenerate Payment Links"}
                                        </button>
                                    )}
                                    {order.orderState === "UnderInspection" && (
                                        <>
                                            <button
                                                onClick={handleApproveInspection}
                                                className="action-btn success"
                                                disabled={actionLoading}
                                            >
                                                Approve Inspection
                                            </button>
                                            <button
                                                onClick={() => setShowRejectInspectionForm(!showRejectInspectionForm)}
                                                className="action-btn danger"
                                                disabled={actionLoading}
                                            >
                                                Reject Inspection
                                            </button>
                                        </>
                                    )}
                                </div>
                            )}

                            {/* Cancel Order - Both parties */}
                            {order.orderState !== "Cancelled" && order.orderState !== "Completed" && !order.isStoreOwnerConfirmed && (
                                <div className="order-actions">
                                    <button
                                        onClick={handleCancelOrder}
                                        className="action-btn danger"
                                        disabled={actionLoading}
                                    >
                                        Cancel Order
                                    </button>
                                </div>
                            )}

                            {/* Payment URLs */}
                            {paymentUrls && (
                                <div className="payment-urls">
                                    <h3>Payment Links</h3>
                                    {paymentUrls.bidPaymentUrl && !order.isBidPaid && (
                                        <a href={paymentUrls.bidPaymentUrl} target="_blank" rel="noopener noreferrer" className="payment-link">
                                            Pay Bid Amount
                                        </a>
                                    )}
                                    {paymentUrls.bidPaymentUrl && order.isBidPaid && (
                                        <span className="payment-link paid">Bid Amount Paid ✓</span>
                                    )}
                                    {paymentUrls.deliveryPaymentUrl && !order.isDeliveryFeePaid && (
                                        <a href={paymentUrls.deliveryPaymentUrl} target="_blank" rel="noopener noreferrer" className="payment-link">
                                            Pay Delivery Fee
                                        </a>
                                    )}
                                    {paymentUrls.deliveryPaymentUrl && order.isDeliveryFeePaid && (
                                        <span className="payment-link paid">Delivery Fee Paid ✓</span>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Customer Confirm Form */}
                        {showCustomerConfirmForm && (
                            <div className="order-detail-section">
                                <h2>Confirm Order</h2>
                                {actionError && (
                                    <div className="form-validation-error" style={{ marginBottom: "16px" }}>
                                        {actionError}
                                    </div>
                                )}
                                {actionSuccess && (
                                    <div className="form-validation-success" style={{ marginBottom: "16px" }}>
                                        {actionSuccess}
                                    </div>
                                )}
                                <form onSubmit={handleCustomerConfirm} className="order-form">
                                    <div className="form-group">
                                        <label>Pickup Location</label>
                                        {userAddresses.length > 0 ? (
                                            <div className="address-selector">
                                                <label>Select from your addresses:</label>
                                                <select
                                                    value={selectedAddressIndex}
                                                    onChange={async (e) => {
                                                        const selectedAddress = userAddresses[e.target.value];
                                                        setSelectedAddressIndex(e.target.value);

                                                        // Use reverse geocoding if fullAddress is not available
                                                        let addressText = selectedAddress.fullAddress || "";
                                                        if (!addressText && selectedAddress.latitude && selectedAddress.longitude) {
                                                            try {
                                                                const geoRes = await fetch(
                                                                    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${selectedAddress.latitude}&lon=${selectedAddress.longitude}`
                                                                );
                                                                const geoData = await geoRes.json();
                                                                addressText = geoData.display_name || "";
                                                            } catch (geoErr) {
                                                                console.error("Failed to reverse geocode:", geoErr);
                                                            }
                                                        }

                                                        // Explicitly set pickup location from selected address
                                                        setCustomerForm(prev => ({
                                                            ...prev,
                                                            pickupLatitude: selectedAddress.latitude?.toString() || "",
                                                            pickupLongitude: selectedAddress.longitude?.toString() || "",
                                                            pickupAddress: addressText,
                                                        }));
                                                    }}
                                                    required
                                                >
                                                    {userAddresses.map((addr, index) => (
                                                        <option key={index} value={index}>
                                                            {addr.fullAddress || `${addr.latitude}, ${addr.longitude}`}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        ) : (
                                            <div className="location-input-group">
                                                <input
                                                    type="text"
                                                    value={customerForm.pickupAddress || (customerForm.pickupLatitude && customerForm.pickupLongitude
                                                        ? `${customerForm.pickupLatitude}, ${customerForm.pickupLongitude}`
                                                        : "")}
                                                    onChange={(e) => { }}
                                                    placeholder="Select location on map"
                                                    readOnly
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setLocationPickerMode("pickup");
                                                        setShowLocationPicker(true);
                                                    }}
                                                    className="location-picker-btn"
                                                >
                                                    Select on Map
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    <div className="form-group">
                                        <label>Phone Number</label>
                                        <input
                                            type="text"
                                            value={customerForm.phoneNumber}
                                            onChange={(e) => {
                                                setCustomerForm({ ...customerForm, phoneNumber: e.target.value });
                                                setActionError(null);
                                            }}
                                            required
                                            maxLength={20}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Payout Account Identifier (IBAN/Wallet Number)</label>
                                        <input
                                            type="text"
                                            value={customerForm.customerPayoutAccountIdentifier}
                                            onChange={(e) => {
                                                setCustomerForm({ ...customerForm, customerPayoutAccountIdentifier: e.target.value });
                                                setActionError(null);
                                            }}
                                            required
                                            maxLength={255}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Payout Name</label>
                                        <input
                                            type="text"
                                            value={customerForm.customerPayoutName}
                                            onChange={(e) => {
                                                setCustomerForm({ ...customerForm, customerPayoutName: e.target.value });
                                                setActionError(null);
                                            }}
                                            required
                                            maxLength={255}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>National ID</label>
                                        <input
                                            type="text"
                                            value={customerForm.customerPayoutNationalId}
                                            onChange={(e) => {
                                                setCustomerForm({ ...customerForm, customerPayoutNationalId: e.target.value });
                                                setActionError(null);
                                            }}
                                            required
                                            maxLength={20}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Bank Code</label>
                                        <input
                                            type="text"
                                            value={customerForm.customerPayoutBankCode}
                                            onChange={(e) => {
                                                setCustomerForm({ ...customerForm, customerPayoutBankCode: e.target.value });
                                                setActionError(null);
                                            }}
                                            required
                                            maxLength={10}
                                        />
                                    </div>
                                    <div className="form-actions">
                                        <button type="submit" className="action-btn primary" disabled={actionLoading}>
                                            {actionLoading ? "Submitting..." : "Confirm Order"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setShowCustomerConfirmForm(false)}
                                            className="action-btn secondary"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {/* Store Owner Info Form */}
                        {showStoreOwnerInfoForm && (
                            <div className="order-detail-section">
                                <h2>Submit Store Owner Info</h2>
                                {actionError && (
                                    <div className="form-validation-error" style={{ marginBottom: "16px" }}>
                                        {actionError}
                                    </div>
                                )}
                                {actionSuccess && (
                                    <div className="form-validation-success" style={{ marginBottom: "16px" }}>
                                        {actionSuccess}
                                    </div>
                                )}
                                <form onSubmit={handleStoreOwnerSubmitInfo} className="order-form">
                                    <div className="form-group">
                                        <label>Dropoff Location</label>
                                        {storeLocations.length > 0 ? (
                                            <div className="address-selector">
                                                <label>Select from your store locations:</label>
                                                <select
                                                    value={selectedStoreLocationIndex}
                                                    onChange={async (e) => {
                                                        const selectedLoc = storeLocations[e.target.value];
                                                        setSelectedStoreLocationIndex(e.target.value);
                                                        setActionError(null);

                                                        let addressText = selectedLoc.fullAddress || "";
                                                        if (!addressText && selectedLoc.latitude && selectedLoc.longitude) {
                                                            try {
                                                                const geoRes = await fetch(
                                                                    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${selectedLoc.latitude}&lon=${selectedLoc.longitude}`
                                                                );
                                                                const geoData = await geoRes.json();
                                                                addressText = geoData.display_name || "";
                                                            } catch (geoErr) {
                                                                console.error("Failed to reverse geocode:", geoErr);
                                                            }
                                                        }

                                                        setStoreOwnerForm(prev => ({
                                                            ...prev,
                                                            dropoffLatitude: selectedLoc.latitude?.toString() || "",
                                                            dropoffLongitude: selectedLoc.longitude?.toString() || "",
                                                            dropoffAddress: addressText,
                                                        }));
                                                    }}
                                                    required
                                                >
                                                    {storeLocations.map((loc, index) => (
                                                        <option key={index} value={index}>
                                                            {loc.fullAddress || `${loc.latitude}, ${loc.longitude}`}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        ) : (
                                            <div className="location-input-group">
                                                <input
                                                    type="text"
                                                    value={storeOwnerForm.dropoffAddress || (storeOwnerForm.dropoffLatitude && storeOwnerForm.dropoffLongitude
                                                        ? `${storeOwnerForm.dropoffLatitude}, ${storeOwnerForm.dropoffLongitude}`
                                                        : "")}
                                                    onChange={(e) => { }}
                                                    placeholder="Select location on map"
                                                    readOnly
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setLocationPickerMode("dropoff");
                                                        setShowLocationPicker(true);
                                                    }}
                                                    className="location-picker-btn"
                                                >
                                                    Select on Map
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    <div className="form-group">
                                        <label>Phone Number</label>
                                        <input
                                            type="text"
                                            value={storeOwnerForm.phoneNumber}
                                            onChange={(e) => {
                                                setStoreOwnerForm({ ...storeOwnerForm, phoneNumber: e.target.value });
                                                setActionError(null);
                                            }}
                                            required
                                            maxLength={20}
                                        />
                                    </div>
                                    <div className="form-actions">
                                        <button type="submit" className="action-btn primary" disabled={actionLoading}>
                                            {actionLoading ? "Submitting..." : "Submit Info"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setShowStoreOwnerInfoForm(false)}
                                            className="action-btn secondary"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {/* Reject Inspection Form */}
                        {showRejectInspectionForm && (
                            <div className="order-detail-section">
                                <h2>Reject Inspection</h2>
                                {actionError && (
                                    <div className="form-validation-error" style={{ marginBottom: "16px" }}>
                                        {actionError}
                                    </div>
                                )}
                                {actionSuccess && (
                                    <div className="form-validation-success" style={{ marginBottom: "16px" }}>
                                        {actionSuccess}
                                    </div>
                                )}
                                <form onSubmit={handleRejectInspection} className="order-form">
                                    <div className="form-group">
                                        <label>Rejection Reason</label>
                                        <textarea
                                            value={rejectionReason}
                                            onChange={(e) => {
                                                setRejectionReason(e.target.value);
                                                setActionError(null);
                                            }}
                                            required
                                            maxLength={1000}
                                            rows={4}
                                        />
                                    </div>
                                    <div className="form-actions">
                                        <button type="submit" className="action-btn danger" disabled={actionLoading}>
                                            {actionLoading ? "Submitting..." : "Reject Inspection"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setShowRejectInspectionForm(false)}
                                            className="action-btn secondary"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}
                    </>
                )}

                {/* Location Picker Modal - outside order conditional */}
                {showLocationPicker && (
                    <div className="location-picker-modal">
                        <LocationPicker
                            onSave={handleLocationSelect}
                            onClose={() => setShowLocationPicker(false)}
                            timeFields={false}
                            autoFillAddress={true}
                        />
                    </div>
                )}
            </div>
        </>
    );
}
