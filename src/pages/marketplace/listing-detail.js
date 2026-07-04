import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import Navbar from "../../common/Navbar/Navbar.js";
import { GetListingPage, AskQuestion, AnswerQuestion, PlaceBid, AcceptBid, UpdateListing, DeleteListing, UpdateBid, WithdrawBid } from "./API/marketplaceService.js";
import "./listing-detail.style.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import ProgressCircle from "../../common/progress-circle/progress.js";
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
    const [showUpdateModal, setShowUpdateModal] = useState(false);
    const [updateForm, setUpdateForm] = useState({
        productName: "",
        description: "",
        productCondition: "",
        primaryImage: null,
        images: [],
    });
    const [updatingBidId, setUpdatingBidId] = useState(null);
    const [updateBidAmount, setUpdateBidAmount] = useState("");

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
    }, [listingId, user]);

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
                    ListingId: listingId,
                    BidAmount: parseFloat(bidAmount),
                });
                setBidAmount("");
                setShowBidForm(false);
                setActionSuccess("Bid placed successfully!");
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
                    BidId: bidId,
                    ListingId: listingId,
                });
                setActionSuccess("Bid accepted successfully!");
                const data = await GetListingPage(listingId);
                setListing(data);
            } catch (err) {
                console.error("Failed to accept bid:", err);
                setActionError(err.message || "Failed to accept bid");
            }
        }
        submit();
    }

    function handleUpdateBid(bidId, currentAmount) {
        setUpdatingBidId(bidId);
        setUpdateBidAmount(currentAmount.toString());
    }

    function handleCancelUpdateBid() {
        setUpdatingBidId(null);
        setUpdateBidAmount("");
    }

    function handleSubmitUpdateBid(e) {
        e.preventDefault();
        setActionError(null);
        setActionSuccess(null);
        const request = {
            BidAmount: parseFloat(updateBidAmount),
        };
        async function submit() {
            try {
                await UpdateBid(updatingBidId, request);
                setUpdatingBidId(null);
                setUpdateBidAmount("");
                setActionSuccess("Bid updated successfully!");
                // Refresh listing
                const data = await GetListingPage(listingId);
                setListing(data);
            } catch (err) {
                console.error("Failed to update bid:", err);
                setActionError(err.message || "Failed to update bid");
            }
        }
        submit();
    }

    function handleWithdrawBid(bidId) {
        if (!window.confirm("Are you sure you want to withdraw this bid?")) return;
        setActionError(null);
        setActionSuccess(null);
        async function submit() {
            try {
                await WithdrawBid(bidId);
                setActionSuccess("Bid withdrawn successfully!");
                // Refresh listing
                const data = await GetListingPage(listingId);
                setListing(data);
            } catch (err) {
                console.error("Failed to withdraw bid:", err);
                setActionError(err.message || "Failed to withdraw bid");
            }
        }
        submit();
    }

    function handleOpenUpdateModal() {
        if (!listing) return;
        setUpdateForm({
            productName: listing.productName,
            description: listing.description,
            productCondition: listing.productCondition,
            primaryImage: null,
            images: [],
        });
        setShowUpdateModal(true);
    }

    function handleUpdateSubmit(e) {
        e.preventDefault();
        setActionError(null);
        setActionSuccess(null);
        if (updateForm.images && updateForm.images.length > 20) {
            setActionError("You can only upload a maximum of 20 additional images");
            return;
        }
        async function submit() {
            try {
                await UpdateListing(listingId, updateForm);
                setShowUpdateModal(false);
                setActionSuccess("Listing updated successfully!");
                const data = await GetListingPage(listingId);
                setListing(data);
            } catch (err) {
                console.error("Failed to update listing:", err);
                setActionError(err.message || "Failed to update listing");
            }
        }
        submit();
    }

    function handleDeleteListing() {
        if (!window.confirm("Are you sure you want to delete this listing?")) return;
        setActionError(null);
        setActionSuccess(null);
        async function submit() {
            try {
                await DeleteListing(listingId);
                setActionSuccess("Listing deleted successfully!");
                navigate("/refurbishment-market/dashboard");
            } catch (err) {
                console.error("Failed to delete listing:", err);
                setActionError(err.message || "Failed to delete listing");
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

    const imageUrls = listing.imageUrls.length > 0
        ? [listing.primaryImageUrl, ...listing.imageUrls.filter(url => url !== listing.primaryImageUrl)]
        : [listing.primaryImageUrl];
    const currentImage = imageUrls[currentImageIndex];

    const isSeller = user && user.userId === listing.sellerId;
    const isStoreOwner = user && user.role === "StoreOwner";

    return (
        <>
            <Navbar user={user} onLogout={logout} />
            <div className="listing-detail-page">
                <button onClick={() => navigate("/refurbishment-market")} className="listing-detail-back">
                    ← Back to Marketplace
                </button>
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
                {isSeller && (
                    <div style={{ marginBottom: "16px", display: "flex", gap: "8px" }}>
                        <button onClick={handleOpenUpdateModal} className="listing-detail-submit-btn">
                            Update Listing
                        </button>
                        <button onClick={handleDeleteListing} className="listing-detail-submit-btn" style={{ backgroundColor: "#dc3545" }}>
                            Delete Listing
                        </button>
                    </div>
                )}
                <div className="listing-detail-content">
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
                                    {new Date(listing.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                        </div>

                        <div className="listing-detail-description">
                            <h2>Description</h2>
                            <p>{listing.description}</p>
                        </div>
                        <div className="listing-detail-bids">
                            <div className="listing-detail-bids-header">
                                <h2>Bids ({listing.bids.length})</h2>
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

                            {listing.bids.length > 0 && (
                                <div className="listing-detail-bids-list">
                                    {listing.bids.map((bid) => {
                                        // Check if current user is bid owner
                                        const isBidOwner = user && (
                                            String(bid.bidderUserId) === String(user.userId) ||
                                            String(bid.bidderStoreOwnerId) === String(user.userId) ||
                                            String(bid.bidderId) === String(user.userId) ||
                                            String(bid.bidderUserID) === String(user.userId) ||
                                            String(bid.BidderUserId) === String(user.userId) ||
                                            String(bid.bidderStoreId) === String(user.storeId) ||
                                            (bid.bidderStoreName && (user.userName === bid.bidderStoreName || user.username === bid.bidderStoreName))
                                        );
                                        return (
                                            <div key={bid.id} className="listing-detail-bid-item">
                                                <div className="listing-detail-bid-info">
                                                    {bid.bidderStoreLogoUrl && (
                                                            <img
                                                                src={bid.bidderStoreLogoUrl}
                                                                alt=""
                                                                className="listing-detail-bid-logo"
                                                            />
                                                        )}
                                                    <div>
                                                        <span className="listing-detail-bid-store">
                                                            <a href={`/store-page/${bid.bidderStoreId}`} target="_blank" rel="noopener noreferrer">
                                                                {bid.bidderStoreName}
                                                            </a>
                                                        </span>
                                                        
                                                        <div className="store-card-metrics">
                                                        </div>
                                                    </div>
                                                    {bid.bidderStoreBadges?.length > 0 && (
                                                        <div className="store-card-badges-row">
                                                            <span className="store-card-badges-label">Badges:</span>
                                                            {bid.bidderStoreBadges.map((badge, i) => (
                                                                <span key={i} className="store-card-badge">
                                                                    {badge}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                                {updatingBidId === bid.id ? (
                                                    <form onSubmit={handleSubmitUpdateBid} className="listing-detail-bid-form" style={{ flex: 1, display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                        <input
                                                            type="number"
                                                            step="0.01"
                                                            min="0.01"
                                                            value={updateBidAmount}
                                                            onChange={(e) => setUpdateBidAmount(e.target.value)}
                                                            placeholder="Enter new bid amount (EGP)"
                                                            required
                                                            className="listing-detail-bid-input"
                                                        />
                                                        <button type="submit" className="listing-detail-submit-btn" style={{ whiteSpace: 'nowrap' }}>
                                                            Update
                                                        </button>
                                                        <button type="button" onClick={handleCancelUpdateBid} style={{ padding: '10px 22px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                                                            Cancel
                                                        </button>
                                                    </form>
                                                ) : (
                                                    <div className="listing-detail-bid-details">
                                                        <div className="listing-detail-bid-amount">
                                                            EGP {bid.amount}
                                                        </div>
                                                        <span className="store-card-rating">
                                                                <FontAwesomeIcon icon={faStar} /> {bid.bidderStoreAverageRating ?? 0}
                                                            </span>
                                                        <div className="listing-detail-bid-trust">
                                                            <div className="store-card-trust-score">
                                                                <ProgressCircle
                                                                    progress={bid.bidderStoreTrustScore}
                                                                    size={50}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                                <div className="listing-detail-bid-actions" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                                    {isSeller && listing.listingState === "Bidding" && (
                                                        <button
                                                            onClick={() => handleAcceptBid(bid.id)}
                                                            className="listing-detail-accept-btn"
                                                        >
                                                            Accept Bid
                                                        </button>
                                                    )}
                                                    {isBidOwner && listing.listingState === "Bidding" && updatingBidId !== bid.id && (
                                                        <>
                                                            <button
                                                                onClick={() => handleUpdateBid(bid.id, bid.amount)}
                                                                className="listing-detail-accept-btn"
                                                                style={{ backgroundColor: '#0d6efd' }}
                                                            >
                                                                Update
                                                            </button>
                                                            <button
                                                                onClick={() => handleWithdrawBid(bid.id)}
                                                                className="listing-detail-accept-btn"
                                                                style={{ backgroundColor: '#dc3545' }}
                                                            >
                                                                Withdraw
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {listing.bids.length === 0 && !showBidForm && (
                                <p className="listing-detail-no-bids">No bids yet.</p>
                            )}
                        </div>
                        <div className="listing-detail-qa">
                            <div className="listing-detail-qa-header">
                                <h2>Questions & Answers ({listing.qAs.length})</h2>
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
                                {listing.qAs.length === 0 ? (
                                    <p className="listing-detail-no-qa">No questions yet.</p>
                                ) : (
                                    listing.qAs.map((qa) => (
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
            {showUpdateModal && (
                <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }} onClick={() => setShowUpdateModal(false)}>
                    <div style={{ backgroundColor: "white", padding: "24px", borderRadius: "8px", maxWidth: "500px", width: "90%" }} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                            <h2 style={{ margin: 0 }}>Update Listing</h2>
                            <button onClick={() => setShowUpdateModal(false)} style={{ border: "none", background: "none", fontSize: "24px", cursor: "pointer" }}>×</button>
                        </div>
                        <form onSubmit={handleUpdateSubmit}>
                            <div style={{ marginBottom: "12px" }}>
                                <label style={{ display: "block", marginBottom: "4px" }}>Product Name *</label>
                                <input
                                    type="text"
                                    required
                                    minLength={3}
                                    maxLength={400}
                                    value={updateForm.productName}
                                    onChange={(e) => setUpdateForm({ ...updateForm, productName: e.target.value })}
                                    style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }}
                                />
                            </div>
                            <div style={{ marginBottom: "12px" }}>
                                <label style={{ display: "block", marginBottom: "4px" }}>Description *</label>
                                <textarea
                                    required
                                    minLength={10}
                                    maxLength={1000}
                                    value={updateForm.description}
                                    onChange={(e) => setUpdateForm({ ...updateForm, description: e.target.value })}
                                    style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px", minHeight: "80px" }}
                                    rows={4}
                                />
                            </div>
                            <div style={{ marginBottom: "12px" }}>
                                <label style={{ display: "block", marginBottom: "4px" }}>Condition *</label>
                                <input
                                    type="text"
                                    required
                                    minLength={3}
                                    maxLength={200}
                                    value={updateForm.productCondition}
                                    onChange={(e) => setUpdateForm({ ...updateForm, productCondition: e.target.value })}
                                    style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }}
                                />
                            </div>
                            <div style={{ marginBottom: "12px" }}>
                                <label style={{ display: "block", marginBottom: "4px" }}>Primary Image (optional)</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setUpdateForm({ ...updateForm, primaryImage: e.target.files[0] })}
                                    style={{ width: "100%" }}
                                />
                            </div>
                            <div style={{ marginBottom: "20px" }}>
                                <label style={{ display: "block", marginBottom: "4px" }}>Additional Images (optional, max 20)</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={(e) => {
                                        const selectedFiles = Array.from(e.target.files);
                                        if (selectedFiles.length > 20) {
                                            setActionError("You can only upload a maximum of 20 additional images");
                                        } else {
                                            setUpdateForm({ ...updateForm, images: selectedFiles });
                                            setActionError(null);
                                        }
                                    }}
                                    style={{ width: "100%" }}
                                />
                                {updateForm.images && updateForm.images.length > 0 && (
                                    <div style={{ marginTop: '8px', fontSize: '0.9rem', color: '#718096' }}>
                                        Selected {updateForm.images.length} image{updateForm.images.length > 1 ? 's' : ''}
                                    </div>
                                )}
                            </div>
                            <div style={{ display: "flex", gap: "8px" }}>
                                <button type="button" onClick={() => setShowUpdateModal(false)} style={{ flex: 1, padding: "10px", backgroundColor: "#6c757d", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>
                                    Cancel
                                </button>
                                <button type="submit" style={{ flex: 1, padding: "10px", backgroundColor: "#0d6efd", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>
                                    Update
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}