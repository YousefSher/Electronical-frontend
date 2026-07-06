import { useState, useEffect } from "react";
import "./cartPage.css";
import { getCart, updateItemQuantity, clearCart as clearCartApi, checkout } from "./API/cartPageService";
import CartItem from "./cartItem";
import Alert from "../../common/alert/Alert";
import NavBar from "../../common/Navbar/Navbar.js";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import { GetUserAddressesApi, GetPhoneNumberApi } from "../profile/profileApi/profileApi";

async function safeJson(response) {
    const text = await response.text();

    if (!text || text.trim() === "") return null;

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

export default function CartPage() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [placingOrder, setPlacingOrder] = useState(false);
    const [alertData, setAlertData] = useState(null);
    const [addresses, setAddresses] = useState([]);
    const [selectedAddressId, setSelectedAddressId] = useState("");
    const [checkoutForm, setCheckoutForm] = useState({
        latitude: "",
        longitude: "",
        phoneNumber: "",
        paymentMethod: "CashOnDelivery"
    });
    const {user, logout} = useAuth();
    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            try {
                const [cartItems, phoneNumberRaw, addressesRaw] = await Promise.all([
                    getCart(),
                    safeJson(await GetPhoneNumberApi()),
                    safeJson(await GetUserAddressesApi())
                ]);
                console.log("phoneNumberRaw:", phoneNumberRaw);
                console.log("addressesRaw:", addressesRaw);
                setItems(cartItems.items ?? []);
                // Process phone number
                let userPhone = "";
                console.log("Processing phoneNumberRaw:", phoneNumberRaw);
                if (typeof phoneNumberRaw === "string") {
                    userPhone = phoneNumberRaw;
                } else if (phoneNumberRaw) {
                    userPhone = phoneNumberRaw.phoneNumber || phoneNumberRaw.value || phoneNumberRaw.PhoneNumber || "";
                }
                console.log("userPhone:", userPhone);
                setCheckoutForm(prev => ({
                    ...prev,
                    phoneNumber: userPhone
                }));
                // Process addresses
                let userAddresses = [];
                if (Array.isArray(addressesRaw)) {
                    userAddresses = addressesRaw;
                } else if (addressesRaw?.$values) {
                    userAddresses = addressesRaw.$values;
                } else if (addressesRaw?.value) {
                    userAddresses = addressesRaw.value;
                }
                console.log("userAddresses:", userAddresses);
                setAddresses(userAddresses);
                
                if (userAddresses.length > 0) {
                    const defaultAddress = userAddresses.find(addr => addr.isDefault);
                    const initialAddress = defaultAddress || userAddresses[0];
                    setSelectedAddressId(initialAddress.id);
                    setCheckoutForm(prev => ({
                        ...prev,
                        latitude: initialAddress.latitude,
                        longitude: initialAddress.longitude
                    }));
                }
            } catch (error) {
                setAlertData({ message: error.message || "Error fetching data", statusCode: error.status || 500, id: Date.now() });
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    async function updateQuantity(id, diff) {
        try {
            const item = items.find(i => i.productDto.id === id);
            const newQuantity = item.quantity + diff;
            if (newQuantity <= 0) {
                await updateItemQuantity(id, 0);
                setItems(prev => prev.filter(item => item.productDto.id !== id));
                setAlertData({
                    message: "Item removed from cart",
                    statusCode: 200,
                    id: Date.now()
                });
            } else {
                await updateItemQuantity(id, newQuantity);
                setItems(prev =>
                    prev.map(item =>
                        item.productDto.id === id
                            ? {
                                ...item,
                                quantity: newQuantity,
                                subTotal: item.unitPrice * newQuantity
                            }
                            : item
                    )
                );

                setAlertData({
                    message: "Item quantity updated",
                    statusCode: 200,
                    id: Date.now()
                });
            }
        } catch (error) {
            setAlertData({
                message: error.message || "Error updating item quantity",
                statusCode: error.status || 500,
                id: Date.now()
            });
        }
    }
    async function removeItem(id) {
        try {
            await updateItemQuantity(id, 0);
            setItems(prev => prev.filter(item => item.productDto.id !== id));
            setAlertData({ message: "Item removed", statusCode: 200, id: Date.now() });
        } catch (error) {
            setAlertData({ message: error.message || "Error removing item from cart", statusCode: error.status || 500, id: Date.now() });
        }
    }
    async function handleClearCart() {
        try {
            await clearCartApi();
            setItems([]);
            setAlertData({ message: "Cart cleared", statusCode: 200, id: Date.now() });
        } catch (error) {
            setAlertData({ message: error.message || "Error clearing cart", statusCode: error.status || 500, id: Date.now() });
        }
    }
    function handleAddressChange(addressId) {
        setSelectedAddressId(addressId);
        const selectedAddress = addresses.find(addr => addr.id === addressId);
        if (selectedAddress) {
            setCheckoutForm(prev => ({
                ...prev,
                latitude: selectedAddress.latitude,
                longitude: selectedAddress.longitude
            }));
        }
    }
    async function handlePlaceOrder() {
        if (!checkoutForm.latitude || !checkoutForm.longitude || !checkoutForm.phoneNumber) {
            setAlertData({
                message: "Please fill in all fields",
                statusCode: 400,
                id: Date.now()
            });
            return;
        }
        setPlacingOrder(true);
        try {
            const result = await checkout({
                latitude: parseFloat(checkoutForm.latitude),
                longitude: parseFloat(checkoutForm.longitude),
                phoneNumber: checkoutForm.phoneNumber,
                paymentMethod: checkoutForm.paymentMethod
            });
            setItems([]);
            setAlertData({
                message: "Order placed successfully!",
                statusCode: 200,
                id: Date.now()
            });
        } catch (error) {
            setAlertData({
                message: error.message || "Error placing order",
                statusCode: error.status || 500,
                id: Date.now()
            });
        } finally {
            setPlacingOrder(false);
        }
    }
    const total = items.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0
    );
    return (
        <><NavBar user={user} onLogout={logout} />
        <div className="cart-page">
            <div className="cart-container">
                {alertData && (
                    <Alert key={alertData.id} message={alertData.message} statusCode={alertData.statusCode} />
                )}
                <div className="cart-header">
                    <h1 className="cart-title">Your Cart</h1>
                    {items.length > 0 && (
                        <button onClick={handleClearCart} className="cart-clear-btn">Clear All</button>
                    )}
                </div>
                {loading ? (
                    <div className="cart-empty">
                        <p className="cart-empty-text">Loading...</p>
                    </div>
                ) : items.length === 0 ? (
                    <div className="cart-empty">
                        <p className="cart-empty-text">Your cart is empty</p>
                    </div>
                ) : (
                    <>
                        <div className="cart-items-list">
                            {items.map((item, index) => (
                                <CartItem
                                    key={item.productDto.id}
                                    item={item}
                                    index={index}
                                    onDecrease={() => updateQuantity(item.productDto.id, -1)}
                                    onIncrease={() => updateQuantity(item.productDto.id, 1)}
                                    onRemove={() => removeItem(item.productDto.id)}
                                />
                            ))}
                        </div>
                        <div className="checkout-form">
                            <h3 className="checkout-title">Checkout Details</h3>
                            {addresses.length > 0 ? (
                                <div className="form-group">
                                    <label htmlFor="address">Delivery Address</label>
                                    <select
                                        id="address"
                                        value={selectedAddressId}
                                        onChange={(e) => handleAddressChange(e.target.value)}
                                        className="form-input"
                                    >
                                        {addresses.map(addr => (
                                            <option key={addr.id} value={addr.id}>
                                                {addr.fullAddress} {addr.isDefault ? "(Default)" : ""}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            ) : (
                                <div className="form-group">
                                    <label style={{ color: "#e65100" }}>No saved addresses found. Please add an address in your profile first.</label>
                                </div>
                            )}
                            <div className="form-group">
                                <label htmlFor="phoneNumber">Phone Number</label>
                                <input
                                    type="tel"
                                    id="phoneNumber"
                                    value={checkoutForm.phoneNumber}
                                    onChange={(e) => setCheckoutForm(prev => ({ ...prev, phoneNumber: e.target.value }))}
                                    placeholder="Enter phone number"
                                    className="form-input"
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="paymentMethod">Payment Method</label>
                                <select
                                    id="paymentMethod"
                                    value={checkoutForm.paymentMethod}
                                    onChange={(e) => setCheckoutForm(prev => ({ ...prev, paymentMethod: e.target.value }))}
                                    className="form-input"
                                >
                                    <option value="CashOnDelivery">Cash on Delivery</option>
                                    <option value="OnlinePayment">Online Payment</option>
                                </select>
                            </div>
                        </div>
                        <div className="cart-footer">
                            <div className="cart-total-row">
                                <span className="cart-total-label">Total:</span>
                                <span className="cart-total-value">EGP {total.toFixed(2)}</span>
                            </div>
                            <button
                                className={`cart-order-btn${placingOrder ? " cart-order-btn--loading" : ""}`}
                                disabled={placingOrder}
                                onClick={handlePlaceOrder}
                            >
                                {placingOrder ? "Placing Order..." : "Make Order"}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div></>
    );
}