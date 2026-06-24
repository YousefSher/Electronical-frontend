import "./StoreCard.style.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar, faPhone, faLocationDot } from "@fortawesome/free-solid-svg-icons";
import ProgressCircle from "../progress-circle/progress.js";
export default function StoreCard({ store }) {
    const {
        StoreId,
        Name,
        LogoUrl,
        Specialty,
        Badges,
        AverageRating,
        TrustScore
    } = store;
    return (
        <div class="store-card">
            <div class="store-card-logo">
                <img src={LogoUrl} alt={Name} />
            </div>
            <div class="store-card-body">
                <div class="store-card__row">
                    <div class="store-card-badges">
                        {Badges.length === 0
                            ? <></>
                            : Badges.map(badge => <span>{badge}</span>)
                        }
                    </div>
                </div>
                <div class="store-card-header">
                    <h3 className="store-card-name">{Name}</h3>
                    <span className="store-card-rating">
                        <FontAwesomeIcon icon={faStar} /> {AverageRating}
                    </span>
                    <div className="store-card-trust-score">
                        <ProgressCircle progress={TrustScore} size={10} />
                    </div>
                </div>
                <div className="store-card-row">
                    <FontAwesomeIcon icon={faLocationDot} className="store-card-icon" />
                    <span>{Specialty}</span>
                </div>
            </div>
        </div>
    );
}
