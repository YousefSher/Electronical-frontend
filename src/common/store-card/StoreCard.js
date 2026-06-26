import "./StoreCard.style.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import ProgressCircle from "../progress-circle/progress.js";
import { Link } from "react-router-dom";
export default function StoreCard({ store }) {
    const {
        storeId,
        name,
        logoUrl,
        specialty,
        badges,
        averageRating,
        trustScore
    } = store;

    return (
        <Link to={`/store-page/${storeId}`} style={{ textDecoration: "none" }}>
            <div className="store-card">
                <div className="store-card-logo">
                    <img src={logoUrl ?? "/placeholder-store.png"} alt={name} />
                </div>
                <div className="store-card-body">
                    <div className="store-card-header">
                        <h3 className="store-card-name">{name}</h3>
                        <div className="store-card-metrics">
                            <span className="store-card-rating">
                                <FontAwesomeIcon icon={faStar} /> {averageRating}
                            </span>
                            <div className="store-card-trust-score">
                                <ProgressCircle progress={trustScore} size={60} />
                            </div>
                        </div>
                    </div>
                    {specialty && (
                        <div className="store-card-badges-row">
                            <span className="store-card-badges-label">Specialty:</span>
                            <span className="store-card-badge">{specialty}</span>
                        </div>
                    )}
                    {badges?.length > 0 && (
                        <div className="store-card-badges-row">
                            <span className="store-card-badges-label">Badges:</span>
                            {badges.map((badge, i) => (
                                <span key={i} className="store-card-badge">{badge}</span>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </Link>
    );
}