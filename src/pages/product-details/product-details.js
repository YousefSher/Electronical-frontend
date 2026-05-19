import {
    getProductQuestions,
    getProductReviews,
    GetProductPageService,
    postAnswer,
    postQuestion
} from "./API/productPageService.js";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import { useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import "./product-details.style.css";
import Alert from "../../common/alert/Alert.js";
export default function ProductDetails() {
    const { user, loading: authLoading } = useAuth();
    const { productId } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [qnas, setQnas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState(null);
    const [question, setQuestion] = useState("");
    const [answers, setAnswers] = useState({});
    const [quantity, setQuantity] = useState(1);
    useEffect(() => {
        if (authLoading) return;
        if (!user) {
            navigate("/login");
            return;
        }
        async function fetchDetails() {
            try {
                const [
                    questionsData,
                    reviewsData,
                    productData
                ] = await Promise.all([
                    getProductQuestions(productId),
                    getProductReviews(productId),
                    GetProductPageService(productId)
                ]);
                setQnas(questionsData || []);
                setReviews(reviewsData || []);
                setProduct(productData);
            } catch (err) {
                setAlert({
                    statusCode: err?.statusCode || 500,
                    message: err?.message || "Failed to load product."
                });
            } finally {
                setLoading(false);
            }
        }
        fetchDetails();
    }, [productId, authLoading, user, navigate]);
    if (loading) {
        return <div className="details-loading">Loading...</div>;
    }
    if (!product) {
        return <div className="details-loading">Product not found.</div>;
    }
    const storeMode =
        user?.role === "StoreOwner" &&
        user?.userId === product.storeId;
    async function handleQuestionSubmit() {
        if (!question.trim()) return;
        try {
            await postQuestion(productId, question);
            const updatedQuestions = await getProductQuestions(productId);
            setQnas(updatedQuestions);
            setQuestion("");
        } catch (err) {
            setAlert({
                statusCode: err?.statusCode || 500,
                message: err?.message || "Failed to post question."
            });
        }
    }
    async function handleAnswerSubmit(questionId) {
        const answerText = answers[questionId];
        if (!answerText?.trim()) return;
        try {
            await postAnswer(questionId, answerText);
            const updatedQuestions = await getProductQuestions(productId);
            setQnas(updatedQuestions);
            setAnswers(prev => ({
                ...prev,
                [questionId]: ""
            }));
        } catch (err) {
            setAlert({
                statusCode: err?.statusCode || 500,
                message: err?.message || "Failed to post answer."
            });
        }
    }
    function renderStars(rating) {
        const rounded = Math.round(rating);
        return "⭐".repeat(rounded);
    }
    return (
        <div className="details-container">
            {alert && (
                <Alert
                    statusCode={alert.statusCode}
                    message={alert.message}
                    key={Date.now}
                />
            )}
            <div className="details-product-row">
                <div className="details-left">
                    <div className="img-box">
                        <img
                            src={
                                product.productImage ||
                                "https://placehold.co/700x500"
                            }
                            alt={product.productName}
                        />
                    </div>
                </div>
                <div className="details-right">
                    <div className="info-box">
                        <h1 className="product-title">
                            {product.productName}
                        </h1>
                        <div className="rating-row">
                            <span>
                                {renderStars(product.averageRating)}
                            </span>
                            <span className="reviews-count">
                                {product.averageRating.toFixed(1)} | {" "}
                                {product.totalReviews} reviews
                            </span>
                        </div>
                        <div className="seller-row">
                            Sold By:
                            <span className="seller-name">
                                {" "}
                                {product.storeName}
                            </span>
                        </div>
                        <div className="price">
                            ${product.price}
                        </div>
                        <p>
                            {product.description}
                        </p>
                        <div className="product-meta">
                            <div className="meta-item">
                                <span className="meta-label">
                                    Condition
                                </span>
                                <span>
                                    {product.productCondition}
                                </span>
                            </div>
                            <div className="meta-item">
                                <span className="meta-label">
                                    Brand
                                </span>
                                <span>
                                    {product.brand}
                                </span>
                            </div>
                            <div className="meta-item">
                                <span className="meta-label">
                                    Category
                                </span>
                                <span>
                                    {product.categoryName}
                                </span>
                            </div>
                            <div className="meta-item">
                                <span className="meta-label">
                                    Stock
                                </span>
                                <span>
                                    Available stock {product.stock}
                                </span>
                            </div>
                            {product.attributes?.map((attr, index) => (
                                <div
                                    className="meta-item"
                                    key={index}
                                >
                                    <span className="meta-label">
                                        {attr.attributeName}
                                    </span>
                                    <span>
                                        {attr.attributeValue}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <div className="cart-row">
                            <input
                                className="quantity-input"
                                type="number"
                                min="1"
                                max={product.stock}
                                value={quantity}
                                onChange={(e) =>
                                    setQuantity(e.target.value)
                                }
                            />
                            <button className="add-cart-btn">
                                Add to cart
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div className="customer-row">
                <div className="customer-reviews">
                    <h2>Store Reviews</h2>
                    {reviews.length === 0 && (
                        <p>No reviews yet.</p>
                    )}
                    {reviews.map((review) => (
                        <div className="review-card" key={review.id}>
                            <div className="review-top">
                                <strong>{review.userName}</strong>
                                <span>{renderStars(review.rating)}</span>
                            </div>
                            <p>{review.comment}</p>
                        </div>
                    ))}
                </div>
                <div className="customer-reviews">
                    <h2>Q&A</h2>
                    <div className="qa-create">
                        <textarea placeholder="Ask a question..." value={question} onChange={(e) =>setQuestion(e.target.value)}/>
                        <button onClick={handleQuestionSubmit}>Post Question</button>
                    </div>
                    {qnas.length === 0 && (
                        <p>No questions yet.</p>
                    )}
                    {qnas.map((qna) => (
                        <div className="qa-card" key={qna.id}>
                            <p>
                                <strong>{qna.userName}:</strong>{" "}{qna.question}
                            </p>
                            {qna.answer ? (
                                <p className="answer">
                                    <strong>{product.storeName}:</strong>{" "}{qna.answer}
                                </p>
                            ) : (
                                storeMode && (
                                    <div className="answer-form">
                                        <textarea placeholder="Write answer..." value={answers[qna.id] || ""}onChange={(e) =>setAnswers(prev => ({...prev,[qna.id]:e.target.value}))}/>
                                        <button onClick={() =>handleAnswerSubmit(qna.id)}>Post Answer</button>
                                    </div>
                                )
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}