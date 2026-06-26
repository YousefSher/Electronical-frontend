import { useState } from "react";
import "./cartPage.css";
export default function CartItem({ item, index, onIncrease, onDecrease, onRemove }) {
    return (
        <div className="cart-item">
            <div className="cart-item-content">
                <div className="cart-img-wrap">
                    <img src={item.imageUrl} alt={item.name} className="cart-item-img" />
                </div>
                <div className="cart-item-info">
                    <p className="cart-item-name">{item.name}</p>
                    <div className="cart-qty-row">
                        <button onClick={onDecrease} className="cart-qty-btn">−</button>
                        <span className="cart-qty-value">{item.quantity}</span>
                        <button onClick={onIncrease} className="cart-qty-btn">+</button>
                    </div>
                    <span className="cart-stock-badge">
                        {item.inStock ? "✔ In Stock" : "✘ Out of Stock"}
                    </span>
                    <p className="cart-sold-by">
                        Sold by:&nbsp;
                        <span className="cart-store-name">{item.soldBy}</span>
                    </p>
                </div>
                <div className="cart-price-col">
                    <span className="cart-price">
                        ${(item.price * item.quantity).toFixed(2)}
                    </span>
                    <button onClick={onRemove} className="cart-remove-btn" title="Remove">
                        ✕
                    </button>
                </div>
            </div>
            <div className="cart-divider" />
        </div>
    );
}