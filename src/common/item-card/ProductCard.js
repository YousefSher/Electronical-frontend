import "./ProductCard.css";
import ProgressCircle from "../progress-circle/progress";
import defaultStore from "../../assets/images/default-store-img.jpg";
import defaulProductImage from "../../assets/images/default-product-img.png";
import { useNavigate } from "react-router-dom";
import { addToCart } from "./API/productCardFunctions";
export default function ProductCard({ product, onAddToCart = null, trustScore = null,handleAlert = null }) {
    const navigate = useNavigate();
    const productName = product.productName ?? product.ProductName;
    const brand = product.brand ?? product.Brand;
    const price = product.price ?? product.Price;
    const productImage = product.productImage ?? product.ProductImage;
    const productCondition = product.productCondition ?? product.ProductCondition;
    const stock = product.stock ?? product.Stock;
    const averageRating = product.averageRating ?? product.AverageRating;
    const createdDate = product.createdDate ?? product.CreatedDate;
    const storeName = product.storeName ?? product.StoreName;
    const tags = product.tags ?? product.Tags ?? [];
    function handleDetails() {
    const id = product.id ?? product.Id ?? product.productId ?? product.ProductId;
        navigate(`/product-details/${id}`);
    }
    async function handleCart() {
        try {
            await addToCart(product.id ?? product.Id,1);
            handleAlert("Added successfully",200)

        } catch (err) {
            if(err)
            console.log(err)
            handleAlert(err.message??"Failed to add to cart",err.status??500)
        }
    }
    return (
        <div className="pc-card">
                <div className="pc-image-wrap">
                    <img src={productImage ?? defaulProductImage} alt={productName} className="pc-image" />
                    {averageRating > 0 && (
                        <span className="pc-rating-badge">★ {averageRating}</span>
                    )}
                    <div className="pc-image-bottom">
                        <div className="pc-store-left">
                            <img src={defaultStore} alt={storeName} className="pc-avatar" />
                            <span className="pc-store-name">{storeName ?? "Store Name"}</span>
                        </div>
                        {trustScore !== null && (
                            <div className="pc-trust">
                                <ProgressCircle progress={trustScore} size={52} />
                            </div>
                        )}
                    </div>
                </div>
            <div className="pc-meta">
                <span className="pc-price">EGP {price ?? "—"}</span>
                <div className="pc-tags">
                    {productCondition && (
                        <span className="pc-tag">{productCondition}</span>
                    )}
                    {brand && <span className="pc-tag">{brand}</span>}
                    {tags.map((tag, i) => (
                        <span key={i} className="pc-tag">{tag}</span>
                    ))}
                    {stock === 0 && (
                        <span className="pc-tag pc-tag--oos">Out of stock</span>
                    )}
                </div>
            </div>
            <p className="pc-title">{productName}</p>
            <div className="pc-footer">
                <span className="pc-listed">
                    {createdDate
                        ? `Listed ${new Date(createdDate).toLocaleDateString()}`
                        : ""}
                </span>
                {onAddToCart !== null && (
                    <button
                        className="pc-cart-btn"
                        onClick={handleCart}
                        disabled={stock === 0}
                    >
                        Add to cart
                    </button>
                )}
                <button
                    className="pc-cart-btn"
                    onClick={handleDetails}
                    disabled={stock === 0}
                >
                    Check Details
                </button>
            </div>
        </div>
    );
}