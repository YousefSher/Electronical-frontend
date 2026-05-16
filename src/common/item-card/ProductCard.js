import "./ProductCard.css";

export default function ProductCard({ product }) {
    const {
        Id,
        ProductName,
        Brand,
        CategoryId,
        CategoryName,
        Price,
        ProductImage,
        ProductCondition,
        Stock,
        AverageRating,
        TotalReviews,
        CreatedDate,
        StoreId,
        StoreName
    } = product;

    return (
        <div className="pc-card">
            {/* Image */}
            <div className="pc-image-wrap">
                <img src={image} alt={title} className="pc-image" />
                <button
                    className={`pc-fav-btn ${isFavorite ? "active" : ""}`}
                    onClick={onToggleFavorite}
                    aria-label="Favourite"
                >
                    ★
                </button>
            </div>

            {/* Store row */}
            <div className="pc-store-row">
                <div className="pc-store-left">
                    <img src={storeAvatar} alt={storeName} className="pc-avatar" />
                    <span className="pc-store-name">{storeName}</span>
                </div>
                <div className="pc-rating">{rating}</div>
            </div>

            {/* Tags + price */}
            <div className="pc-meta">
                <span className="pc-price">${price}</span>
                <div className="pc-tags">
                    {tags.map((tag) => (
                        <span key={tag} className="pc-tag">{tag}</span>
                    ))}
                </div>
            </div>

            {/* Title */}
            <p className="pc-title">{title}</p>

            {/* Footer */}
            <div className="pc-footer">
                <span className="pc-listed">Listed {listedAt}</span>
                <button className="pc-cart-btn" onClick={onAddToCart}>
                    Add to cart
                </button>
            </div>
        </div>
    );
}
