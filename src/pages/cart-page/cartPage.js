import { useState } from "react";
import "./cartPage.css";
import {getCart,updateItemQuantity,clearCart} from "./API/cartPageService";
import { useEffect } from "react";
import CartItem from "./cartItem";
import Alert from "../../common/alert/Alert";
export default function CartPage(){
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [alertData, setAlertData] = useState(null);
    useEffect(() => {
        const fetchCart = async () => {
            setLoading(true);
            try {
                const cartItems = await getCart();
                setItems(cartItems);
            } catch (error) {
                setAlertData({ message: "Error fetching cart", statusCode: 500, id: Date.now() });
                console.error("Error fetching cart:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCart();
    }, []);
    async function updateQuantity(id,diff){
        try {
            const res = await updateItemQuantity(id, diff);
            if(res.success){
                setItems(prev =>prev.map(item =>item.id === id? { ...item, quantity:Math.max(1, item.quantity+diff)}:item));
                setAlertData({ message: "Item quantity updated", statusCode: 200, id: Date.now() });
            } else {
                setAlertData({ message: res.message || "Failed to update item quantity", statusCode: 400, id: Date.now() });
            }
        } catch (error) {
            setAlertData({ message: "Error updating item quantity", statusCode: 500, id: Date.now() });
            console.error("Error updating item quantity:", error);
        }
    }
    function removeItem(id){
        try {
            const res = updateItemQuantity(id, 0);
            if(res.success){
                setItems(prev => prev.filter(item=>item.id!==id));
            } else {
                setAlertData({ message: res.message || "Failed to update item quantity", statusCode: 400, id: Date.now() });
            }
        } catch (error) {
            setAlertData({ message: "Error removing item from cart", statusCode: 500, id: Date.now() });
            console.error("Error removing item from cart:", error);
        }
    }
    function clearCart(){
        try {
            const res = clearCart();
            if(res.success){
                setItems([]);
                setAlertData({ message: "Cart cleared", statusCode: 200, id: Date.now() });
            } else {
                setAlertData({ message: res.message || "Failed to clear cart", statusCode: 400, id: Date.now() });
            }
        } catch (error) {
            setAlertData({ message: "Error clearing cart", statusCode: 500, id: Date.now() });
            console.error("Error clearing cart:", error);
        }
    }
    const total=items.reduce((sum,item)=>sum+item.price*item.quantity,0);
    return (
        <div className="cart-page">
            <div className="cart-container">
                <Alert key={alertData.id} message={alertData.message} statusCode={alertData.statusCode} />  
                <div className="cart-header">
                    <h1 className="cart-title">Your Cart</h1>
                    {items.length > 0 && (
                        <button onClick={clearCart} className="cart-clear-btn">Clear All</button>
                    )}
                </div>
                {items.length === 0 ? (
                    <div className="cart-empty">
                        <p className="cart-empty-text">Your cart is empty</p>
                    </div>
                ) : (
                    <>
                        <div className="cart-items-list">
                            {items.map((item, index) => (
                                <CartItem key={item.id} item={item}
                                    index={index}onDecrease={() => updateQuantity(item.id, -1)}
                                    onRemove={() => removeItem(item.id)}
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
                                    setLoading(true);
                                    setTimeout(() => setLoading(false), 1500);
                                }}
                            >
                                {loading ? "Placing Order..." : "Make Order"}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

