import { useState, useEffect } from "react";
import { CreateStoreReviewApi, EditStoreReviewApi, DeleteStoreReviewApi } from "../API/OrderApi";
import Alert from "../../../common/alert/Alert";

function CreateReviewForm({ onSubmit }) {
    const [rating, setRating] = useState(5);
    const [reviewText, setReviewText] = useState("");

    function handleSubmit() {
        onSubmit(rating, reviewText);
        setRating(5);
        setReviewText("");
    }

    return (
        <div className="review-form">
            <h3>Review this Store</h3>
            <div className="review-form-rating">
                <label>Rating</label>
                <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                    {[1, 2, 3, 4, 5].map(n => (
                        <option key={n} value={n}>{n} ⭐</option>
                    ))}
                </select>
            </div>
            <textarea
                placeholder="Write your review... (optional)"
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
            />
            <button onClick={handleSubmit}>Post Review</button>
        </div>
    );
}

function EditReviewForm({ review, onEdit, onDelete }) {
    const [rating, setRating] = useState(review.rating ?? 5);
    const [reviewText, setReviewText] = useState(review.reviewText ?? "");
    const [editing, setEditing] = useState(false);

    if (!editing) {
        return (
            <div className="review-form">
                <p>You reviewed this store: {"⭐".repeat(Math.round(rating))}</p>
                <button onClick={() => setEditing(true)}>Edit</button>
                <button onClick={onDelete}>Delete</button>
            </div>
        );
    }

    return (
        <div className="review-form">
            <h3>Edit Your Review</h3>
            <div className="review-form-rating">
                <label>Rating</label>
                <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                    {[1, 2, 3, 4, 5].map(n => (
                        <option key={n} value={n}>{n} ⭐</option>
                    ))}
                </select>
            </div>
            <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
            />
            <button onClick={() => { onEdit(rating, reviewText); setEditing(false); }}>Save</button>
            <button onClick={() => setEditing(false)}>Cancel</button>
        </div>
    );
}

export default function OrderReviewSection({ order, user }) {
    const [userReview, setUserReview] = useState(null);
    const [canReview, setCanReview] = useState(true);
    const [alert, setAlert] = useState(null);
    const [submitted, setSubmitted] = useState(false);

    // Only show for completed orders where user is the customer
    if (order.orderState !== "Completed") return null;
    if (user?.role === "StoreOwner") return null;

    async function handleCreateReview(rating, reviewText) {
        try {
            const result = await CreateStoreReviewApi(order.storeId, rating, reviewText, order.id);
            setUserReview({ rating, reviewText, reviewId: result?.reviewId ?? result?.id });
            setSubmitted(true);
            setAlert({ statusCode: 200, message: "Review posted!" });
        } catch (err) {
            if (err.status === 401 || err.status === 403) setCanReview(false);
            setAlert({ statusCode: err?.status || 500, message: err?.message || "Failed to post review." });
        }
    }

    async function handleEditReview(rating, reviewText) {
        try {
            await EditStoreReviewApi(userReview.reviewId ?? userReview.id, rating, reviewText);
            setUserReview(prev => ({ ...prev, rating, reviewText }));
            setAlert({ statusCode: 200, message: "Review updated!" });
        } catch (err) {
            setAlert({ statusCode: err?.status || 500, message: err?.message || "Failed to edit review." });
        }
    }

    async function handleDeleteReview() {
        try {
            await DeleteStoreReviewApi(userReview.reviewId ?? userReview.id);
            setUserReview(null);
            setSubmitted(false);
            setAlert({ statusCode: 200, message: "Review deleted." });
        } catch (err) {
            setAlert({ statusCode: err?.status || 500, message: err?.message || "Failed to delete review." });
        }
    }

    return (
        <div className="order-detail-section">
            <h2>Rate your experience</h2>
            {alert && <Alert key={Date.now()} statusCode={alert.statusCode} message={alert.message} />}
            {canReview ? (
                userReview
                    ? <EditReviewForm review={userReview} onEdit={handleEditReview} onDelete={handleDeleteReview} />
                    : <CreateReviewForm onSubmit={handleCreateReview} />
            ) : (
                <p>You are not eligible to review this store.</p>
            )}
        </div>
    );
}