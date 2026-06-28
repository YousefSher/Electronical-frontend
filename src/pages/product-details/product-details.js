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
        if (authLoading) return;
        if (!user) { navigate("/login"); return; }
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
    }, [productId, authLoading, user, navigate]);

    useEffect(() => {
        if (qnasPage === 1) return;
        getProductQuestions(productId, 10)
            .then(data => {
                setQnas(data.items ?? []);
                setQnasTotalPages(data.totalPages ?? 1);
            })
            .catch(err => setAlert({ statusCode: err?.status || 500, message: err?.message || "Failed to load questions." }));
    }, [qnasPage]);

    async function handleQuestionSubmit() {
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
        try {
            await addToCartApi(productId, quantity);
            setAlert({ statusCode: 200, message: "Item added to cart" });
        } catch (err) {
            setAlert({ statusCode: err?.status || 500, message: err?.message || "Failed to add to cart." });
        }
    }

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

    const storeMode = user.roles?.includes("StoreOwner") && user?.storeId === storeId;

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
<<<<<<< HEAD
                    <div className="details-right">
                        <div className="info-box">
                            <h1 className="product-title">{productName}</h1>
                            <div className="rating-row">
                                <span>{renderStars(averageRating)}</span>
                                <span className="reviews-count">
                                    {averageRating?.toFixed(1)} | {totalReviews} reviews
                                </span>
=======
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
>>>>>>> 77bd9a9d0eab9d31c8c839715d11ac55bb33d4d1
                            </div>
                            <div className="seller-row">
                                Sold By: <span className="seller-name">{storeName}</span>
                            </div>
                            <div className="price">${price}</div>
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
                                    onChange={(e) => setQuantity(Number(e.target.value))}
                                />
                                <button className="add-cart-btn" onClick={handleCart}>Add to cart</button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="customer-row">
                    {/* Reviews — now a self-contained component */}
                    <ReviewSection productId={productId} user={user} storeMode={storeMode} />

                    {/* Q&A */}
                    <div className="question-form ">
                        <h2>Q&A</h2>
                        <div className="qa-create">
                            <textarea
                                placeholder="Ask a question..."
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                            />
                            <button onClick={handleQuestionSubmit}>Post Question</button>
                        </div>
                        {qnas.length === 0 && <p>No questions yet.</p>}
                        {qnas.map((qna) => (
                            <div className="qa-card" key={qna.id ?? qna.Id}>
                                <p>
                                    <strong>{qna.customerName ?? qna.CustomerName}:</strong>{" "}
                                    {qna.question ?? qna.Question}
                                </p>
                                {(qna.answer ?? qna.Answer) ? (
                                    <p className="answer">
                                        <strong>{storeName}:</strong>{" "}
                                        {qna.answer ?? qna.Answer}
                                    </p>
                                ) : (
                                    storeMode && (
                                        <div className="answer-form footer-form">
                                            <textarea
                                                placeholder="Write answer..."
                                                value={answers[qna.id ?? qna.Id] || ""}
                                                onChange={(e) => setAnswers(prev => ({
                                                    ...prev,
                                                    [qna.id ?? qna.Id]: e.target.value
                                                }))}
                                            />
                                            <button onClick={() => handleAnswerSubmit(qna.id ?? qna.Id)}>
                                                Post Answer
                                            </button>
                                        </div>
                                    )
                                )}
                            </div>
                        ))}
                        <Pagination page={qnasPage} totalPages={qnasTotalPages} onPageChange={setQnasPage} />
                    </div>
                </div>
            </div>
        </>
    );
}