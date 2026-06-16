import "./ProductCard.css";
import Progress from "../progress-circle/progress";
export default function ProductCard({ product, isFavorite, onToggleFavorite, onAddToCart }){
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
    let score = 0;let storeImage=require(`../../assets/images/default-store-img.jpg`);
    // try {
    //     {score,storeImage}=await getStoreScore(StoreId);
    // }catch (err) {
    //     storeImage = require(`../../assets/images/default-store-img.jpg`);score=0;
    //     console.error("Error fetching store score:", err);
    // }

    return (
        <div className="pc-card">
            <div className="pc-image-wrap">
                <img src={ProductImage} alt={ProductName} className="pc-image" />
                <button
                    className={`pc-fav-btn ${isFavorite ? "active" : ""}`}
                    onClick={onToggleFavorite}
                    aria-label="Favourite"
                >
                    ★
                </button>
            </div>
            <div className="pc-store-row">
                <div className="pc-store-left">
                    <img src={storeImage} alt={StoreName} className="pc-avatar" />
                    <span className="pc-store-name">{StoreName}</span>
                </div>
                <div className="pc-store-right">
                    <Progress progress={score} size={100} /> 
                </div>
                <div className="pc-rating">{AverageRating}</div>
            </div>
            <div className="pc-meta">
                <span className="pc-price">${Price}</span>
                {/* <div className="pc-tags">
                    {tags.map((tag) => (
                        <span key={tag} className="pc-tag">{tag}</span>
                    ))}
                </div> */}
            </div>
            <p className="pc-title">{ProductName}</p>
            <div className="pc-footer">
                <span className="pc-listed">Listed {new Date(CreatedDate).toLocaleDateString()}</span>
                <button className="pc-cart-btn" onClick={onAddToCart}>
                    Add to cart
                </button>
            </div>
        </div>
    );
}
