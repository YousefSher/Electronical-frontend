import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import Navbar from "../../common/Navbar/Navbar.js";
import { GetListingPage, AskQuestion, AnswerQuestion, PlaceBid, AcceptBid } from "./API/marketplaceService.js";
import "./listing-detail.style.css";

export default function ListingDetail() {
    const { user, logout } = useAuth();
    const { listingId } = useParams();
    const navigate = useNavigate();
    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [questionForm, setQuestionForm] = useState("");
    const [answerForm, setAnswerForm] = useState({});
    const [showQuestionForm, setShowQuestionForm] = useState(false);
    const [showBidForm, setShowBidForm] = useState(false);
    const [bidAmount, setBidAmount] = useState("");
    const [actionError, setActionError] = useState(null);
    const [actionSuccess, setActionSuccess] = useState(null);

    useEffect(() => {
        let isMounted = true;
        let controller = new AbortController();
        async function fetchListing() {
            setLoading(true);
            try {
                const data = await GetListingPage(listingId);
                if (isMounted && !controller.signal.aborted) {
                    setListing(data);
                }
            } catch (err) {
                if (isMounted && !controller.signal.aborted) {
                    console.error("Failed to load listing:", err);
                    setActionError(err.message || "Failed to load listing");
                }
            } finally {
                if (isMounted && !controller.signal.aborted) setLoading(false);
            }
        }
        fetchListing();
        return () => {
            isMounted = false;
            controller.abort();
        };
    }, [listingId]);

    function handleAskQuestion(e) {
        e.preventDefault();
        setActionError(null);
        setActionSuccess(null);
        async function submit() {
            try {
                await AskQuestion({
                    listingId,
                    question: questionForm,
                });
                setQuestionForm("");
                setShowQuestionForm(false);
                setActionSuccess("Question asked successfully!");
                // Refresh listing
                const data = await GetListingPage(listingId);
                setListing(data);
            } catch (err) {
                console.error("Failed to ask question:", err);
                setActionError(err.message || "Failed to ask question");
            }
        }
        submit();
    }

    function handleAnswerQuestion(questionId, answer) {
        setActionError(null);
        setActionSuccess(null);
        async function submit() {
            try {
                await AnswerQuestion({
                    questionId,
                    answer,
                });
                setAnswerForm({ ...answerForm, [questionId]: "" });
                setActionSuccess("Answer submitted successfully!");
                // Refresh listing
                const data = await GetListingPage(listingId);
                setListing(data);
            } catch (err) {
                console.error("Failed to answer question:", err);
                setActionError(err.message || "Failed to answer question");
            }
        }
        submit();
    }

    function handlePlaceBid(e) {
        e.preventDefault();
        setActionError(null);
        setActionSuccess(null);
        async function submit() {
            try {
                await PlaceBid({
                    listingId,
                    bidAmount: parseFloat(bidAmount),
                });
                setBidAmount("");
                setShowBidForm(false);
                setActionSuccess("Bid placed successfully!");
                // Refresh listing
                const data = await GetListingPage(listingId);
                setListing(data);
            } catch (err) {
                console.error("Failed to place bid:", err);
                setActionError(err.message || "Failed to place bid");
            }
        }
        submit();
    }

    function handleAcceptBid(bidId) {
        setActionError(null);
        setActionSuccess(null);
        async function submit() {
            try {
                await AcceptBid({
                    bidId,
                    listingId,
                });
                setActionSuccess("Bid accepted successfully!");
                // Refresh listing
                const data = await GetListingPage(listingId);
                setListing(data);
            } catch (err) {
                console.error("Failed to accept bid:", err);
                setActionError(err.message || "Failed to accept bid");
            }
        }
        submit();
    }

    function handleNextImage() {
        setCurrentImageIndex((prev) => (prev + 1) % imageUrls.length);
    }

    function handlePrevImage() {
        setCurrentImageIndex((prev) => (prev - 1 + imageUrls.length) % imageUrls.length);
    }

    if (loading) {
        return (
            <>
                <Navbar user={user} onLogout={logout} />
                <div className="listing-detail-page">
                    <p className="listing-detail-loading">Loading...</p>
                </div>
            </>
        );
    }

    if (!listing) {
        return (
            <>
                <Navbar user={user} onLogout={logout} />
                <div className="listing-detail-page">
                    <p className="listing-detail-error">Listing not found.</p>
                </div>
            </>
        );
    }

    const imageUrls = listing.imageUrls && listing.imageUrls.length > 0
        ? [listing.primaryImageUrl, ...listing.imageUrls.filter(url => url !== listing.primaryImageUrl)]
        : [listing.primaryImageUrl];
    const currentImage = imageUrls[currentImageIndex];

    const isSeller = user && user.userId === listing.sellerId;
    const isStoreOwner = user && user.role === "StoreOwner";

    return (
        <>
            <Navbar user={user} onLogout={logout} />
            <div className="listing-detail-page">
                {/* Back Button */}
                <button onClick={() => navigate("/refurbishment-market")} className="listing-detail-back">
                    ← Back to Marketplace
                </button>

                {/* Error/Success Messages */}
                {actionError && (
                    <div className="form-validation-error" style={{ marginBottom: "16px" }}>
                        {actionError}
                    </div>
                )}
                {actionSuccess && (
                    <div className="form-validation-success" style={{ marginBottom: "16px" }}>
                        {actionSuccess}
                    </div>
                )}

                {/* Main Content */}
                <div className="listing-detail-content">
                    {/* Images */}
                    <div className="listing-detail-images">
                        <div className="listing-detail-main-image">
                            <img
                                src={currentImage}
                                alt={listing.productName}
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = "https://placehold.co/300x300/e2e8f0/718096?text=No+Image";
                                }}
                            />
                            {imageUrls.length > 1 && (
                                <>
                                    <button onClick={handlePrevImage} className="listing-detail-image-nav listing-detail-prev">
                                        ‹
                                    </button>
                                    <button onClick={handleNextImage} className="listing-detail-image-nav listing-detail-next">
                                        ›
                                    </button>
                                </>
                            )}
                        </div>
                        {imageUrls.length > 1 && (
                            <div className="listing-detail-thumbnails">
                                {imageUrls.map((url, index) => (
                                    <img
                                        key={index}
                                        src={url}
                                        alt={`Thumbnail ${index + 1}`}
                                        className={`listing-detail-thumbnail ${index === currentImageIndex ? "active" : ""}`}
                                        onClick={() => setCurrentImageIndex(index)}
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = "https://placehold.co/80x80/e2e8f0/718096?text=No+Image";
                                        }}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Details */}
                    <div className="listing-detail-info">
                        <div className="listing-detail-header">
                            <h1 className="listing-detail-title">{listing.productName}</h1>
                            <span className={`listing-detail-state listing-detail-state-${listing.listingState.toLowerCase()}`}>
                                {listing.listingState}
                            </span>
                        </div>

                        <div className="listing-detail-meta">
                            <div className="listing-detail-meta-item">
                                <span className="listing-detail-label">Seller:</span>
                                <span className="listing-detail-value">{listing.sellerUserName}</span>
                            </div>
                            <div className="listing-detail-meta-item">
                                <span className="listing-detail-label">Condition:</span>
                                <span className="listing-detail-value">{listing.productCondition || "N/A"}</span>
                            </div>
                            <div className="listing-detail-meta-item">
                                <span className="listing-detail-label">Bids:</span>
                                <span className="listing-detail-value">{listing.bidCount}</span>
                            </div>
                            <div className="listing-detail-meta-item">
                                <span className="listing-detail-label">Listed:</span>
                                <span className="listing-detail-value">
                                    {new Date(listing.createdAt + 'Z').toLocaleDateString()}
                                </span>
                            </div>
                        </div>

                        <div className="listing-detail-description">
                            <h2>Description</h2>
                            <p>{listing.description}</p>
                        </div>

                        {/* Bids Section */}
                        <div className="listing-detail-bids">
                            <div className="listing-detail-bids-header">
                                <h2>Bids ({listing.bids ? listing.bids.length : 0})</h2>
                                {isStoreOwner && !isSeller && (
                                    <button
                                        onClick={() => setShowBidForm(!showBidForm)}
                                        className="listing-detail-bid-btn"
                                    >
                                        {showBidForm ? "Cancel" : "Place Bid"}
                                    </button>
                                )}
                            </div>

                            {showBidForm && (
                                <form onSubmit={handlePlaceBid} className="listing-detail-bid-form">
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        value={bidAmount}
                                        onChange={(e) => setBidAmount(e.target.value)}
                                        placeholder="Enter bid amount (EGP)"
                                        required
                                        className="listing-detail-bid-input"
                                    />
                                    <button type="submit" className="listing-detail-submit-btn">
                                        Submit Bid
                                    </button>
                                </form>
                            )}

                            {listing.bids && listing.bids.length > 0 && (
                                <div className="listing-detail-bids-list">
                                    {listing.bids.map((bid) => (
                                        <div key={bid.id} className="listing-detail-bid-item">
                                            <div className="listing-detail-bid-info">
                                                <span className="listing-detail-bid-store">{bid.bidderStoreName}</span>
                                                {bid.bidderStoreLogoUrl && (
                                                    <img src={bid.bidderStoreLogoUrl} alt="" className="listing-detail-bid-logo" />
                                                )}
                                            </div>
                                            <div className="listing-detail-bid-details">
                                                <div className="listing-detail-bid-amount">
                                                    EGP {bid.amount}
                                                </div>
                                                <div className="listing-detail-bid-trust">
                                                    Trust Score: {bid.bidderStoreTrustScore}
                                                </div>
                                            </div>
                                            {isSeller && listing.listingState === "Bidding" && (
                                                <div className="listing-detail-bid-actions">
                                                    <button
                                                        onClick={() => handleAcceptBid(bid.id)}
                                                        className="listing-detail-accept-btn"
                                                    >
                                                        Accept Bid
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {(!listing.bids || listing.bids.length === 0) && !showBidForm && (
                                <p className="listing-detail-no-bids">No bids yet.</p>
                            )}
                        </div>

                        {/* Q&A Section */}
                        <div className="listing-detail-qa">
                            <div className="listing-detail-qa-header">
                                <h2>Questions & Answers ({(listing.qAs || listing.qas || listing.QAs || []).length})</h2>
                                {user && user.role === "StoreOwner" && !isSeller && (
                                    <button
                                        onClick={() => setShowQuestionForm(!showQuestionForm)}
                                        className="listing-detail-ask-btn"
                                    >
                                        {showQuestionForm ? "Cancel" : "Ask Question"}
                                    </button>
                                )}
                            </div>

                            {showQuestionForm && (
                                <form onSubmit={handleAskQuestion} className="listing-detail-question-form">
                                    <textarea
                                        value={questionForm}
                                        onChange={(e) => setQuestionForm(e.target.value)}
                                        placeholder="Ask a question about this listing..."
                                        rows={3}
                                        required
                                        minLength={5}
                                        maxLength={1000}
                                    />
                                    <button type="submit" className="listing-detail-submit-btn">
                                        Submit Question
                                    </button>
                                </form>
                            )}

                            <div className="listing-detail-qa-list">
                                {(!listing.qAs && !listing.qas && !listing.QAs) || ((listing.qAs || listing.qas || listing.QAs || []).length === 0) ? (
                                    <p className="listing-detail-no-qa">No questions yet.</p>
                                ) : (
                                    (listing.qAs || listing.qas || listing.QAs || []).map((qa) => (
                                        <div key={qa.id} className="listing-detail-qa-item">
                                            <div className="listing-detail-question">
                                                <div className="listing-detail-qa-header-info">
                                                    <span className="listing-detail-qa-author">
                                                        {qa.askedByStoreName || qa.askedByUserName}
                                                    </span>
                                                    <span className="listing-detail-qa-date">
                                                        {new Date(qa.askedAt + 'Z').toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <p className="listing-detail-qa-text">{qa.question}</p>
                                            </div>
                                            {qa.answer ? (
                                                <div className="listing-detail-answer">
                                                    <div className="listing-detail-qa-header-info">
                                                        <span className="listing-detail-qa-author">Seller</span>
                                                        <span className="listing-detail-qa-date">
                                                            {qa.answeredAt ? new Date(qa.answeredAt + 'Z').toLocaleDateString() : ""}
                                                        </span>
                                                    </div>
                                                    <p className="listing-detail-qa-text">{qa.answer}</p>
                                                </div>
                                            ) : isSeller && (
                                                <form
                                                    onSubmit={(e) => {
                                                        e.preventDefault();
                                                        handleAnswerQuestion(qa.id, answerForm[qa.id]);
                                                    }}
                                                    className="listing-detail-answer-form"
                                                >
                                                    <textarea
                                                        value={answerForm[qa.id] || ""}
                                                        onChange={(e) => setAnswerForm({ ...answerForm, [qa.id]: e.target.value })}
                                                        placeholder="Write your answer..."
                                                        rows={2}
                                                        required
                                                        minLength={1}
                                                        maxLength={1000}
                                                    />
                                                    <button type="submit" className="listing-detail-submit-btn">
                                                        Answer
                                                    </button>
                                                </form>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
