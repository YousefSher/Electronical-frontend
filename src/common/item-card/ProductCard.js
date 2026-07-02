import "./ProductCard.css";
import ProgressCircle from "../progress-circle/progress";
import defaultStore from "../../assets/images/default-store-img.jpg";
import defaulProductImage from "../../assets/images/default-product-img.png";
import { useNavigate } from "react-router-dom";
import { addToCart } from "./API/productCardFunctions";
export default function ProductCard({ product, onAddToCart = null, trustScore = null, handleAlert = null, isMarketplace = false }) {
    const navigate = useNavigate();
    const productName = product.productName ?? product.ProductName;
    const brand = product.brand ?? product.Brand;
    const price = product.price ?? product.Price;
    const productImage = isMarketplace 
        ? (product.primaryImageUrl ?? product.PrimaryImageUrl ?? product.productImage ?? product.ProductImage)
        : (product.productImage ?? product.ProductImage);
    const productCondition = product.productCondition ?? product.ProductCondition;
    const stock = product.stock ?? product.Stock;
    const averageRating = product.averageRating ?? product.AverageRating;
    const createdDate = product.createdDate ?? product.CreatedDate;
    const storeName = isMarketplace 
        ? (product.sellerUserName ?? product.SellerUserName ?? product.storeName ?? product.StoreName)
        : (product.storeName ?? product.StoreName);
    const tags = product.tags ?? product.Tags ?? [];
    const listingState = product.listingState ?? product.ListingState;
    const bidCount = product.bidCount ?? product.BidCount;

    function handleDetails() {
        const id = product.id ?? product.Id ?? product.productId ?? product.ProductId;
        if (isMarketplace) {
            navigate(`/refurbishment-market/${id}`);
        } else {
            navigate(`/product-details/${id}`);
        }
    }
    async function handleCart() {
        try {
            await addToCart(product.id ?? product.Id, 1);
            handleAlert("Added successfully", 200)
        } catch (err) {
            handleAlert(err.message ?? "Failed to add to cart", err.status ?? 500)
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
                        {(!isMarketplace && product.storeId !== null) ? (
                            <span className="pc-store-name"><a style={{color:"white"}} href={`/store-page/${product.storeId}`}>{storeName ?? "Store Name"}</a></span>
                        ):( <span className="pc-store-name">{storeName ?? "Store Name"}</span>)}
                    </div>
                    {trustScore !== null && (
                        <div className="pc-trust">
                            <ProgressCircle progress={trustScore} size={52} />
                        </div>
                    )}
                </div>
            </div>
            <div className="pc-meta">
                <span className="pc-price">
                    {isMarketplace ? `${bidCount ?? 0} Bids` : `EGP ${price ?? "—"}`}
                </span>
                <div className="pc-tags">
                    {productCondition && (
                        <span className="pc-tag">{productCondition}</span>
                    )}
                    {isMarketplace && listingState && (
                        <span className={`pc-tag pc-tag-state-${listingState.toLowerCase()}`}>{listingState}</span>
                    )}
                    {brand && <span className="pc-tag">{brand}</span>}
                    {tags.map((tag, i) => (
                        <span key={i} className="pc-tag">{tag}</span>
                    ))}
                    {!isMarketplace && stock === 0 && (
                        <span className="pc-tag pc-tag--oos">Out of stock</span>
                    )}
                </div>
            </div>
            <p className="pc-title">{productName}</p>
            {isMarketplace && product.description && (
                <p className="pc-description" title={product.description}>{product.description}</p>
            )}
            <div className="pc-footer">
                <span className="pc-listed">
                    {createdDate
                        ? `Listed ${new Date(createdDate).toLocaleDateString()}`
                        : ""}
                </span>
                {onAddToCart !== null && !isMarketplace && (
                    <button
                        className="pc-cart-btn"
                        onClick={handleCart}
                        disabled={stock === 0}
                    >
                        Add to cart
                    </button>
                )}
                <button
                    className={`pc-cart-btn ${isMarketplace ? "pc-bid-btn" : ""}`}
                    onClick={handleDetails}
                    disabled={!isMarketplace && stock === 0}
                >
                    {isMarketplace ? "Bid" : "Check Details"}
                </button>
            </div>
        </div>
    );
}