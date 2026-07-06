import { getProductQuestions, getProductReviews, getProductPage, postAnswer, postQuestion } from "./API/productPageService.js";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import { useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import "./product-details.style.css";
import Alert from "../../common/alert/Alert.js";
import defaulProductImage from "../../assets/images/default-product-img.png";
import Pagination from "../../common/Pagination/Pagination.js";
import NavBar from "../../common/Navbar/Navbar.js";
import { addToCartApi } from "./API/productPageApi.js";
import ReviewSection from "./components/reviewSection.js";
import { handleResult } from "../../setup/fetch.js";

export default function ProductDetails() {
    const { user, loading: authLoading, logout } = useAuth();
    const { productId } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [qnas, setQnas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState(null);
    const [question, setQuestion] = useState("");
    const [answers, setAnswers] = useState({});
    const [quantity, setQuantity] = useState(1);
    const [qnasPage, setQnasPage] = useState(1);
    const [qnasTotalPages, setQnasTotalPages] = useState(1);

    useEffect(() => {
        async function fetchDetails() {
            try {
                const [questionsData, productData] = await Promise.all([
                    getProductQuestions(productId),
                    getProductPage(productId)
                ]);
                setQnas(questionsData.items ?? []);
                setQnasTotalPages(questionsData.totalPages ?? 1);
                setProduct(productData);
            } catch (err) {
                setAlert({ statusCode: err?.status || 500, message: err?.message || "Failed to load product." });
            } finally {
                setLoading(false);
            }
        }
        fetchDetails();
    }, [productId]);

    useEffect(() => {
        if (qnasPage === 1) return;
        getProductQuestions(productId, 10)
            .then(data => {
                setQnas(data.items ?? []);
                setQnasTotalPages(data.totalPages ?? 1);
            })
            .catch(err => setAlert({ statusCode: err?.status || 500, message: err?.message || "Failed to load questions." }));
    }, [qnasPage]);

    if (loading) return <div className="details-loading">Loading...</div>;
    if (!product) return <div className="details-loading">Product not found.</div>;

    const {
        productName,
        description,
        brand,
        price,
        productImage,
        productCondition,
        stock,
        averageRating,
        totalReviews,
        categoryName,
        storeId,
        storeName,
        attributes = [],
    } = product;

    const storeMode = user?.roles?.includes("StoreOwner") && user?.storeId === storeId;

    async function handleQuestionSubmit() {
        if (!user) {
            setAlert({ statusCode: 401, message: "Please log in to post a question." });
            return;
        }
        if (!question.trim()) return;
        try {
            await postQuestion(productId, user.userId, question);
            const updated = await getProductQuestions(productId);
            setQnas(updated.items ?? []);
            setQuestion("");
        } catch (err) {
            setAlert({ statusCode: err?.status || 500, message: err?.message || "Failed to post question." });
        }
    }

    async function handleAnswerSubmit(questionId) {
        if (!user) {
            setAlert({ statusCode: 401, message: "Please log in to post an answer." });
            return;
        }
        const answerText = answers[questionId];
        if (!answerText?.trim()) return;
        try {
            await postAnswer(questionId, user.userId, answerText);
            const updated = await getProductQuestions(productId);
            setQnas(updated.items ?? []);
            setAnswers(prev => ({ ...prev, [questionId]: "" }));
        } catch (err) {
            setAlert({ statusCode: err?.status || 500, message: err?.message || "Failed to post answer." });
        }
    }

    async function handleCart() {
        if (!user) {
            setAlert({ statusCode: 401, message: "Please log in to add to cart." });
            return;
        }
        if (quantity > stock) {
            setAlert({ statusCode: 400, message: `Cannot add ${quantity} items. Only ${stock} in stock.` });
            return;
        }
        try {
            await handleResult(await addToCartApi(productId, quantity), "Failed to add to cart");
            setAlert({ statusCode: 200, message: "Item added to cart" });
        } catch (err) {
            setAlert({ statusCode: err?.status || 500, message: err?.message || "Failed to add to cart." });
        }
    }

    function renderStars(rating) {
        return "⭐".repeat(Math.round(rating ?? 0));
    }

    return (
        <>
            <NavBar user={user} onLogout={logout} />
            <div className="details-container">
                {alert && <Alert statusCode={alert.statusCode} message={alert.message} key={Date.now()} />}
                <div className="details-product-row">
                    <div className="details-left">
                        <div className="img-box">
                            <img src={productImage || defaulProductImage} alt={productName} />
                        </div>
                    </div>
                    <div className="details-right">
                        <div className="info-box">
                            <h1 className="product-title">{productName}</h1>
                            <div className="rating-row">
                                <span>{renderStars(averageRating)}</span>
                                <span className="reviews-count">
                                    {averageRating?.toFixed(1)} | {totalReviews} reviews
                                </span>
                            </div>
                            <div className="seller-row">
                                Sold By: <span className="seller-name">{storeName}</span>
                            </div>
                            <div className="price">EGP {price}</div>
                            <p>{description}</p>
                            <div className="product-meta">
                                <div className="meta-item">
                                    <span className="meta-label">Condition</span>
                                    <span>{productCondition}</span>
                                </div>
                                <div className="meta-item">
                                    <span className="meta-label">Brand</span>
                                    <span>{brand}</span>
                                </div>
                                <div className="meta-item">
                                    <span className="meta-label">Category</span>
                                    <span>{categoryName}</span>
                                </div>
                                <div className="meta-item">
                                    <span className="meta-label">Stock</span>
                                    <span>Available: {stock}</span>
                                </div>
                                {attributes.map((attr, i) => (
                                    <div className="meta-item" key={i}>
                                        <span className="meta-label">{attr.attributeName ?? attr.AttributeName}</span>
                                        <span>{attr.attributeValue ?? attr.AttributeValue}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="cart-row">
                                <input
                                    className="quantity-input"
                                    type="number"
                                    min="1"
                                    max={stock}
                                    value={quantity}
                                    onChange={(e) => {
                                    const value = Number(e.target.value);
                                    if (value > stock) {
                                        setQuantity(stock);
                                    } else if (value < 1) {
                                        setQuantity(1);
                                    } else {
                                        setQuantity(value);
                                    }
                                }}
                                />
                                <button className="add-cart-btn" onClick={handleCart}>Add to cart</button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="customer-row">
                    <ReviewSection productId={productId} user={user} storeMode={storeMode} />
                    <div className="qa-panel customer-reviews">
                        <h2>Q&A</h2>

                        {/* Ask form */}
                        <div className="qa-ask-form">
                            <textarea
                                className="rev-textarea"
                                placeholder="Ask a question about this product…"
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                                rows={3}
                            />
                            <button className="rev-submit-btn" onClick={handleQuestionSubmit}>
                                Post Question
                            </button>
                        </div>

                        {qnas.length === 0 && (
                            <div className="rev-empty">
                                <p>No questions yet. Be the first to ask!</p>
                            </div>
                        )}

                        {qnas.map((qna) => {
                            const id = qna.id ?? qna.Id;
                            const asker = qna.customerName ?? qna.CustomerName ?? "Customer";
                            const questionText = qna.question ?? qna.Question;
                            const answerText = qna.answer ?? qna.Answer;
                            const hue = [...asker].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
                            const initials = asker.split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase();
                            return (
                                <div className="qa-card" key={id}>
                                    {/* Question row */}
                                    <div className="qa-q-row">
                                        <span className="rev-avatar" style={{ background: `hsl(${hue},55%,48%)` }}>
                                            {initials}
                                        </span>
                                        <div className="qa-q-body">
                                            <div className="qa-q-meta">
                                                <span className="rev-username">{asker}</span>
                                                {answerText
                                                    ? <span className="qa-badge qa-badge--answered">✓ Answered</span>
                                                    : <span className="qa-badge qa-badge--pending">Awaiting answer</span>}
                                            </div>
                                            <p className="qa-question-text">{questionText}</p>
                                        </div>
                                    </div>

                                    {/* Answer */}
                                    {answerText ? (
                                        <div className="qa-answer-row">
                                            <span className="qa-store-label">🏪 {storeName}</span>
                                            <p className="qa-answer-text">{answerText}</p>
                                        </div>
                                    ) : storeMode && (
                                        <div className="qa-reply-form">
                                            <textarea
                                                className="rev-textarea"
                                                placeholder="Write your answer…"
                                                rows={2}
                                                value={answers[id] || ""}
                                                onChange={(e) => setAnswers(prev => ({ ...prev, [id]: e.target.value }))}
                                            />
                                            <button
                                                className="rev-submit-btn"
                                                onClick={() => handleAnswerSubmit(id)}
                                            >
                                                Post Answer
                                            </button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}

                        <Pagination page={qnasPage} totalPages={qnasTotalPages} onPageChange={setQnasPage} />
                    </div>
                </div>
            </div>
        </>
    );
}