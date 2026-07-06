import { useState, useEffect } from "react";
import { CreateStoreReviewApi, EditStoreReviewApi, DeleteStoreReviewApi } from "../API/OrderApi";
import Pagination from "../../../common/Pagination/Pagination";
import Alert from "../../../common/alert/Alert";
import "../product-details.style.css";

const STAR_OPTS = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];

function StarDisplay({ rating, max = 5 }) {
    const filled = Math.round((rating ?? 0) * 2) / 2;
    return (
        <span className="rev-stars" aria-label={`${filled} out of ${max} stars`}>
            {[1, 2, 3, 4, 5].map(i => {
                const pct = Math.min(Math.max(filled - (i - 1), 0), 1);
                return (
                    <span key={i} className="rev-star-wrap">
                        <span className="rev-star rev-star--bg">★</span>
                        <span className="rev-star rev-star--fill" style={{ width: `${pct * 100}%` }}>★</span>
                    </span>
                );
            })}
        </span>
    );
}

function Avatar({ name }) {
    const initials = (name ?? "?").split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase();
    const hue = [...(name ?? "")].reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360;
    return (
        <span className="rev-avatar" style={{ background: `hsl(${hue},55%,48%)` }}>
            {initials}
        </span>
    );
}

function RatingSelect({ value, onChange }) {
    return (
        <div className="rev-rating-row">
            <label className="rev-rating-label">Your rating</label>
            <div className="rev-star-picker">
                {STAR_OPTS.map(n => (
                    <button
                        key={n}
                        type="button"
                        className={`rev-star-pick-btn${value >= n ? " active" : ""}`}
                        onClick={() => onChange(n)}
                        title={`${n} stars`}
                    >
                        ★
                    </button>
                ))}
                <span className="rev-rating-val">{value} / 5</span>
            </div>
        </div>
    );
}

function CreateReviewForm({ onSubmit }) {
    const [rating, setRating] = useState(5);
    const [reviewText, setReviewText] = useState("");

    function handleSubmit() {
        if (!rating) return;
        onSubmit(rating, reviewText);
        setRating(5);
        setReviewText("");
    }

    return (
        <div className="rev-form-card">
            <h3 className="rev-form-title">Write a Review</h3>
            <RatingSelect value={rating} onChange={setRating} />
            <textarea
                className="rev-textarea"
                placeholder="Share your experience… (optional)"
                value={reviewText}
                onChange={e => setReviewText(e.target.value)}
            />
            <button className="rev-submit-btn" onClick={handleSubmit}>Post Review</button>
        </div>
    );
}

function EditReviewForm({ review, onEdit, onDelete }) {
    const [rating, setRating] = useState(review.rating ?? review.Rating ?? 5);
    const [reviewText, setReviewText] = useState(review.reviewText ?? review.ReviewText ?? "");
    const [editing, setEditing] = useState(false);

    if (!editing) {
        return (
            <div className="rev-own-card">
                <span className="rev-own-label">Your review</span>
                <StarDisplay rating={rating} />
                <p className="rev-own-text">{reviewText || <em>No comment left.</em>}</p>
                <div className="rev-own-actions">
                    <button className="rev-edit-btn" onClick={() => setEditing(true)}>Edit</button>
                    <button className="rev-delete-btn" onClick={onDelete}>Delete</button>
                </div>
            </div>
        );
    }

    return (
        <div className="rev-form-card">
            <h3 className="rev-form-title">Edit Your Review</h3>
            <RatingSelect value={rating} onChange={setRating} />
            <textarea
                className="rev-textarea"
                value={reviewText}
                onChange={e => setReviewText(e.target.value)}
            />
            <div className="rev-form-actions">
                <button className="rev-cancel-btn" onClick={() => setEditing(false)}>Cancel</button>
                <button className="rev-submit-btn" onClick={() => { onEdit(rating, reviewText); setEditing(false); }}>
                    Save Changes
                </button>
            </div>
        </div>
    );
}

function formatDate(raw) {
    if (!raw) return "";
    try {
        return new Date(raw).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
    } catch { return raw; }
}


export default function ReviewSection({ order, user }) {
    const [reviews, setReviews] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [canReview, setCanReview] = useState(true);
    const [userReview, setUserReview] = useState(null);
    const [alert, setAlert] = useState(null);
    const storeId = order?.storeId ?? order?.StoreId;
    const storeMode = user?.role === "StoreOwner" || user?.role === "SuperAdmin";
    if (order?.orderState !== "Completed") return null;
    if (storeMode) return null;

    async function handleCreateReview(rating, reviewText) {
        try {
            await CreateStoreReviewApi(storeId, rating, reviewText, order.id);
            setAlert({ statusCode: 200, message: "Review posted!", id: Date.now() });
        } catch (err) {
            if (err.status === 401 || err.status === 403) setCanReview(false);
            setAlert({ statusCode: err?.status || 500, message: err?.message || "Failed to post review.", id: Date.now() });
        }
    }

    async function handleEditReview(rating, reviewText) {
        try {
            await EditStoreReviewApi(userReview.reviewId ?? userReview.id, rating, reviewText);
            setAlert({ statusCode: 200, message: "Review updated!", id: Date.now() });
        } catch (err) {
            setAlert({ statusCode: err?.status || 500, message: err?.message || "Failed to edit review.", id: Date.now() });
        }
    }

    async function handleDeleteReview() {
        try {
            await DeleteStoreReviewApi(userReview.reviewId ?? userReview.id);
            setUserReview(null);
            setAlert({ statusCode: 200, message: "Review deleted.", id: Date.now() });
        } catch (err) {
            setAlert({ statusCode: err?.status || 500, message: err?.message || "Failed to delete review.", id: Date.now() });
        }
    }

    return (
        <div className="customer-reviews">
            <h2>Rate Your Experience</h2>
            {/* FIX: was alert.id which was always undefined — added id: Date.now() above */}
            {alert && <Alert key={alert.id} statusCode={alert.statusCode} message={alert.message} />}

            {reviews.length === 0 && (
                <div className="rev-empty">
                    <span className="rev-empty-icon">💬</span>
                    <p>No reviews yet. Be the first to review this store!</p>
                </div>
            )}

            {reviews.map(review => {
                const name = review.customerUserName ?? review.CustomerUserName ?? "User";
                const rating = review.rating ?? review.Rating ?? 0;
                const text = review.reviewText ?? review.ReviewText;
                const date = formatDate(review.reviewDate ?? review.ReviewDate);
                return (
                    <div className="review-card" key={review.id ?? review.Id}>
                        <div className="review-top">
                            <Avatar name={name} />
                            <div className="rev-meta">
                                <span className="rev-username">{name}</span>
                                <span className="rev-date">{date}</span>
                            </div>
                            <div className="rev-badge-wrap">
                                <StarDisplay rating={rating} />
                                <span className="rev-rating-num">{rating}/5</span>
                            </div>
                        </div>
                        {text && <p className="rev-text">{text}</p>}
                    </div>
                );
            })}

            {canReview ? (
                userReview
                    ? <EditReviewForm review={userReview} onEdit={handleEditReview} onDelete={handleDeleteReview} />
                    : <CreateReviewForm onSubmit={handleCreateReview} />
            ) : (
                <p className="review-disabled">You must purchase from this store to leave a review.</p>
            )}

            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
    );
}