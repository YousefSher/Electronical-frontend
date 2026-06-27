import { useState, useEffect } from "react";
import { CreateProductReviewApi, EditProductReviewApi, DeleteProductReviewApi } from "../API/productPageApi";
import { getProductReviews } from "../API/productPageService";
import Pagination from "../../../common/Pagination/Pagination";
import Alert from "../../../common/alert/Alert";
import "../product-details.style.css"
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
        <div className="review-form">
            <h3>Write a Review</h3>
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
    const [rating, setRating] = useState(review.rating ?? review.Rating ?? 5);
    const [reviewText, setReviewText] = useState(review.reviewText ?? review.ReviewText ?? "");
    const [editing, setEditing] = useState(false);

    if (!editing) {
        return (
            <div className="review-form">
                <p>You reviewed this product: {"⭐".repeat(rating)}</p>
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

function renderStars(rating) {
    return "⭐".repeat(Math.round(rating ?? 0));
}

export default function ReviewSection({ productId, user, storeMode }) {
    const [reviews, setReviews] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [canReview, setCanReview] = useState(true);
    const [userReview, setUserReview] = useState(null);
    const [alert, setAlert] = useState(null);

    useEffect(() => {
        getProductReviews(productId, 10)
            .then(data => {
                const items = data.items ?? [];
                setReviews(items);
                setTotalPages(data.totalPages ?? 1);
                // check if current user already reviewed
                const existing = items.find(r => (r.userId ?? r.UserId) === user?.userId);
                setUserReview(existing ?? null);
            })
            .catch(err => setAlert({ statusCode: err?.status || 500, message: err?.message || "Failed to load reviews." }));
    }, [productId, page]);

    async function handleCreateReview(rating, reviewText) {
        try {
            await CreateProductReviewApi(productId, rating, reviewText);
            const updated = await getProductReviews(productId, 10);
            const items = updated.items ?? [];
            setReviews(items);
            setUserReview(items.find(r => (r.userId ?? r.UserId) === user?.userId) ?? null);
            setAlert({ statusCode: 200, message: "Review posted!" });
        } catch (err) {
            if (err.status === 401 || err.status === 403) setCanReview(false);
            setAlert({ statusCode: err?.status || 500, message: err?.message || "Failed to post review." });
        }
    }

    async function handleEditReview(rating, reviewText) {
        try {
            await EditProductReviewApi(userReview.id ?? userReview.Id, rating, reviewText);
            const updated = await getProductReviews(productId, 10);
            const items = updated.items ?? [];
            setReviews(items);
            setUserReview(items.find(r => (r.userId ?? r.UserId) === user?.userId) ?? null);
            setAlert({ statusCode: 200, message: "Review updated!" });
        } catch (err) {
            setAlert({ statusCode: err?.status || 500, message: err?.message || "Failed to edit review." });
        }
    }

    async function handleDeleteReview() {
        try {
            await DeleteProductReviewApi(userReview.id ?? userReview.Id);
            const updated = await getProductReviews(productId, 10);
            setReviews(updated.items ?? []);
            setUserReview(null);
            setAlert({ statusCode: 200, message: "Review deleted." });
        } catch (err) {
            setAlert({ statusCode: err?.status || 500, message: err?.message || "Failed to delete review." });
        }
    }

    return (
        <div className="customer-reviews">
            <h2>Product Reviews</h2>
            {alert && <Alert key={alert.id} statusCode={alert.statusCode} message={alert.message} />}
            {reviews.length === 0 && <p>No reviews yet.</p>}
            {reviews.map((review) => (
                <div className="review-card" key={review.id ?? review.Id}>
                    <div className="review-top">
                        <strong>{review.customerUserName ?? review.CustomerUserName}</strong>
                        <span>{renderStars(review.rating ?? review.Rating)}</span>
                        <span>{review.reviewDate ?? review.ReviewDate}</span>
                    </div>
                    <p>{review.reviewText ?? review.ReviewText}</p>
                </div>
            ))}
            {!storeMode && (
                canReview ? (
                    userReview
                        ? <EditReviewForm review={userReview} onEdit={handleEditReview} onDelete={handleDeleteReview} />
                        : <CreateReviewForm onSubmit={handleCreateReview} />
                ) : (
                    <p className="review-disabled">You must purchase this product to leave a review.</p>
                )
            )}
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
    );
}