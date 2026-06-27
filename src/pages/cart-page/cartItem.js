import { useState } from "react";
import "./cartPage.css";
import defaulProductImage from "../../assets/images/default-product-img.png";
export default function CartItem({ item, index, onIncrease, onDecrease, onRemove }) {
    return (
        <div className="cart-item">
            <div className="cart-item-content">
                <div className="cart-img-wrap">
                    <img src={item.productDto.productImage??defaulProductImage} alt={item.productDto.productName} className="cart-item-img" />
                </div>
                <div className="cart-item-info">
                    <p className="cart-item-name">{item.productDto.productName}</p><br/>
                    <p className="cart-item-name">{item.unitPrice}EGP</p>
                    <div className="cart-qty-row">
                        <button onClick={onDecrease} className="cart-qty-btn">−</button>
                        <span className="cart-qty-value">{item.quantity}</span>
                        <button onClick={onIncrease} className="cart-qty-btn">+</button>
                    </div>
                    <span className="cart-stock-badge">
                        {item.productDto.stock ? "In Stock" : "Out of Stock"}
                    </span>
                    <p className="cart-sold-by">
                        Sold by:&nbsp;
                        <span className="cart-store-name">{item.productDto.storeName}</span>
                    </p>
                </div>
                <div className="cart-price-col">
                    <span className="cart-price">
                        EGP{(item.subTotal).toFixed(2)}
                    </span>
                    <button onClick={onRemove} className="cart-remove-btn" title="Remove">
                        ✕
                    </button>
                </div>
            </div>
        </div>
    );
}