import { useState, useEffect } from "react";
import "./cartPage.css";
import { getCart, updateItemQuantity, clearCart as clearCartApi } from "./API/cartPageService";
import CartItem from "./cartItem";
import Alert from "../../common/alert/Alert";
import NavBar from "../../common/Navbar/Navbar.js";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
export default function CartPage() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [alertData, setAlertData] = useState(null);
    const {user, logout} = useAuth();
    useEffect(() => {
        async function fetchCart() {
            setLoading(true);
            try {
                const cartItems = await getCart();
                setItems(cartItems.items?? []);
            } catch (error) {
                setAlertData({ message: error.message || "Error fetching cart", statusCode: error.status || 500, id: Date.now() });
            } finally {
                setLoading(false);
            }
        }
        fetchCart();
    }, []);

    async function updateQuantity(id, diff) {
        try {
            const item = items.find(i => i.productDto.id === id);

            await updateItemQuantity(id, item.quantity + diff);

            setItems(prev =>
                prev.map(item =>
                    item.productDto.id === id
                        ? {
                            ...item,
                            quantity: Math.max(1, item.quantity + diff)
                        }
                        : item
                )
            );

            setAlertData({
                message: "Item quantity updated",
                statusCode: 200,
                id: Date.now()
            });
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
                        <div className="cart-footer">
                            <div className="cart-total-row">
                                <span className="cart-total-label">Total:</span>
                                <span className="cart-total-value">${total.toFixed(2)}</span>
                            </div>
                            <button
                                className={`cart-order-btn${loading ? " cart-order-btn--loading" : ""}`}
                                disabled={loading}
                                onClick={() => {
                                    console.log("Place order");
                                }}
                            >
                                {loading ? "Placing Order..." : "Make Order"}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div></>
    );
}