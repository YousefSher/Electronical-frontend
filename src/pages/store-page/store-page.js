import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import NavBar from "../../common/Navbar/Navbar.js";
import ProductCard from "../../common/item-card/ProductCard.js";
import StoreSection from "./components/StoreSection.js";
import { BrandingModal, SectionModal, RefundPolicyModal } from "./components/StoreModals.js";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import defaultStoreImg from "../../assets/images/default-store-img.jpg";
import {
    getStorePage,
    getStoreReviews,
    getAllStoreProducts,
    updateStoreBranding,
    updateRefundPolicy,
    deleteRefundPolicy,
    createSection,
    updateSection,
} from "./API/storePageService.js";
import "./store-page.style.css";

const ALL_PAGE_SIZE  = 8;
const REV_PAGE_SIZE  = 5;

/* ── Helpers ─────────────────────────────────────────────────────────── */
function Stars({ rating }) {
    const full = Math.floor(rating);
    const half = rating - full >= 0.5;
    return (
        <span className="sp-review-stars" aria-label={`${rating} stars`}>
            {"★".repeat(full)}{half ? "½" : ""}{"☆".repeat(5 - full - (half ? 1 : 0))}
        </span>
    );
}

function formatTime(ts) {
    if (!ts) return "";
    const [h, m] = ts.split(":");
    const hour = parseInt(h, 10);
    return `${hour % 12 || 12}:${m} ${hour < 12 ? "AM" : "PM"}`;
}

/* ── Main Component ─────────────────────────────────────────────────── */
export default function StorePage() {
    const { id: storeId } = useParams();
    const { user, logout } = useAuth();

    /* store data */
    const [store,    setStore]    = useState(null);
    const [sections, setSections] = useState([]); // sorted by displayOrder
    const [loading,  setLoading]  = useState(true);
    const [error,    setError]    = useState(null);

    /* all products */
    const [allProducts,     setAllProducts]     = useState([]);
    const [allPage,         setAllPage]         = useState(1);
    const [allHasNext,      setAllHasNext]      = useState(false);
    const [allSearch,       setAllSearch]       = useState("");
    const [allSearchInput,  setAllSearchInput]  = useState("");
    const [allLoading,      setAllLoading]      = useState(false);

    /* reviews */
    const [reviews,      setReviews]      = useState([]);
    const [revHasMore,   setRevHasMore]   = useState(false);
    const [revNextCursor, setRevNextCursor] = useState({ date: null, id: null });
    const [revPrevStack,  setRevPrevStack]  = useState([]); // stack of {date,id} cursors for back
    const [revCurCursor,  setRevCurCursor]  = useState({ date: null, id: null }); // current page cursor
    const [revLoading,   setRevLoading]   = useState(false);

    /* modals */
    const [showBranding,  setShowBranding]  = useState(false);
    const [showNewSection,setShowNewSection]= useState(false);
    const [showRefund,    setShowRefund]    = useState(false);

    /* selected location (for dropdown) */
    const [selectedLocIdx, setSelectedLocIdx] = useState(0);

    const isOwner = !!(user && store && user.userId === store.ownerUserId);

    /* ── Load store page ─────────────────────────────────────────────── */
    useEffect(() => {
        if (!storeId) return;
        setLoading(true);
        getStorePage(storeId)
            .then(data => {
                console.log("[StorePage] API response:", data);
                setStore(data);
                setSections([...data.sections].sort((a, b) => a.displayOrder - b.displayOrder));
            })
            .catch(e => {
                console.error("[StorePage] load error:", e);
                setError(e.message);
            })
            .finally(() => setLoading(false));
    }, [storeId]);

    /* ── Load all products ───────────────────────────────────────────── */
    const fetchAllProducts = useCallback(async (page, search) => {
        setAllLoading(true);
        try {
            const data = await getAllStoreProducts(storeId, page, ALL_PAGE_SIZE, search);
            setAllProducts(data?.products ?? []);
            setAllHasNext(data?.hasNextPage ?? false);
        } catch (e) { console.error(e); }
        finally { setAllLoading(false); }
    }, [storeId]);

    useEffect(() => {
        if (!storeId) return;
        fetchAllProducts(allPage, allSearch);
    }, [storeId, allPage, allSearch, fetchAllProducts]);

    /* ── Load reviews ────────────────────────────────────────────────── */
    const fetchReviews = useCallback(async (cursor) => {
        setRevLoading(true);
        try {
            const data = await getStoreReviews(storeId, REV_PAGE_SIZE, cursor.date, cursor.id);
            setReviews(data.items);
            setRevHasMore(data.hasMore);
            setRevNextCursor({ date: data.nextCursorDate, id: data.nextCursorId });
        } catch (e) { console.error(e); }
        finally { setRevLoading(false); }
    }, [storeId]);

    useEffect(() => {
        if (!storeId) return;
        fetchReviews({ date: null, id: null });
    }, [storeId, fetchReviews]);

    /* ── Review pagination ───────────────────────────────────────────── */
    function revNextPage() {
        setRevPrevStack(s => [...s, revCurCursor]);
        setRevCurCursor(revNextCursor);
        fetchReviews(revNextCursor);
    }
    function revPrevPage() {
        const prev = [...revPrevStack];
        const cur = prev.pop() ?? { date: null, id: null };
        setRevPrevStack(prev);
        setRevCurCursor(cur);
        fetchReviews(cur);
    }

    /* ── Section mutations ───────────────────────────────────────────── */
    async function handleCreateSection(name, order) {
        const newSec = await createSection(name, order);
        setSections(prev =>
            [...prev, { sectionId: newSec.sectionId ?? newSec, sectionName: name, displayOrder: order }]
                .sort((a, b) => a.displayOrder - b.displayOrder)
        );
    }

    function handleSectionDeleted(sectionId) {
        setSections(prev => prev.filter(s => s.sectionId !== sectionId));
    }

    function handleSectionRenamed(sectionId, name, order) {
        setSections(prev =>
            prev.map(s => s.sectionId === sectionId ? { ...s, sectionName: name, displayOrder: order } : s)
                .sort((a, b) => a.displayOrder - b.displayOrder)
        );
    }

    async function handleMoveSection(idx, direction) {
        const updated = [...sections];
        const swapIdx = direction === "up" ? idx - 1 : idx + 1;
        const aOrder  = updated[idx].displayOrder;
        const bOrder  = updated[swapIdx].displayOrder;
        // swap display orders
        updated[idx]     = { ...updated[idx],     displayOrder: bOrder };
        updated[swapIdx] = { ...updated[swapIdx], displayOrder: aOrder };
        setSections([...updated].sort((a, b) => a.displayOrder - b.displayOrder));
        try {
            await Promise.all([
                updateSection(updated[idx].sectionId,     { displayOrder: bOrder }),
                updateSection(updated[swapIdx].sectionId, { displayOrder: aOrder }),
            ]);
        } catch (e) { alert(e.message); }
    }

    /* ── Branding save ───────────────────────────────────────────────── */
    async function handleBrandingSave(logoFile, bannerFile) {
        const result = await updateStoreBranding(logoFile, bannerFile);
        setStore(prev => ({
            ...prev,
            logoUrl:   result?.logoUrl   ?? (logoFile   ? URL.createObjectURL(logoFile)   : prev.logoUrl),
            bannerUrl: result?.bannerUrl ?? (bannerFile ? URL.createObjectURL(bannerFile) : prev.bannerUrl),
        }));
    }

    /* ── Refund policy ───────────────────────────────────────────────── */
    async function handleRefundSave(text) {
        await updateRefundPolicy(text);
        setStore(prev => ({ ...prev, refundPolicy: text }));
    }
    async function handleRefundDelete() {
        await deleteRefundPolicy();
        setStore(prev => ({ ...prev, refundPolicy: null }));
    }

    /* ── Render guards ───────────────────────────────────────────────── */
    if (loading) return <><NavBar user={user} onLogout={logout} /><div className="sp-loading">Loading store…</div></>;
    if (error)   return <><NavBar user={user} onLogout={logout} /><div className="sp-error"><span>⚠ {error}</span></div></>;
    if (!store)  return null;

    const selectedLoc = store.locations?.[selectedLocIdx];
    const hasBadges   = store.badges?.length > 0;
    const hasTrust    = store.trustScore > 0;

    /* ── JSX ─────────────────────────────────────────────────────────── */
    return (
        <>
            <NavBar user={user} onLogout={logout} />
            <div className="sp-page">

                {/* Banner */}
                <div className="sp-banner-wrap">
                    {store.bannerUrl && <img src={store.bannerUrl} alt="store banner" className="sp-banner-img" />}
                    <div className="sp-banner-overlay" />
                    {isOwner && (
                        <button className="sp-banner-edit-btn" onClick={() => setShowBranding(true)}>
                            ✏️ Edit Banner &amp; Logo
                        </button>
                    )}
                </div>

                <div className="sp-main">
                    {/* Identity row */}
                    <div className="sp-header">
                        <div className="sp-identity-row">
                            <div className="sp-logo-wrap">
                                <img
                                    src={store.logoUrl || defaultStoreImg}
                                    alt={store.name}
                                    className="sp-logo"
                                />
                                {isOwner && (
                                    <button className="sp-logo-edit-btn" title="Edit logo"
                                        onClick={() => setShowBranding(true)}>✏</button>
                                )}
                            </div>
                            <div className="sp-name-block">
                                <h1 className="sp-store-name">{store.name}</h1>
                                <div className="sp-badges-row">
                                    <span className="sp-specialty-chip">{store.specialty}</span>
                                    <span className="sp-rating-chip">★ {Number(store.averageRating).toFixed(1)}</span>
                                    {hasTrust && (
                                        <span className="sp-trust-chip">🛡 Trust {Number(store.trustScore).toFixed(0)}</span>
                                    )}
                                    {hasBadges && store.badges.map(b => (
                                        <span key={b} className="sp-badge">🏅 {b}</span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Info bar */}
                        <div className="sp-info-bar">
                            {store.locations?.length > 0 && (
                                <select className="sp-info-select"
                                    value={selectedLocIdx}
                                    onChange={e => setSelectedLocIdx(Number(e.target.value))}>
                                    {store.locations.map((loc, i) => (
                                        <option key={i} value={i}>
                                            {loc.fullAddress || `Location ${i + 1}`}
                                        </option>
                                    ))}
                                </select>
                            )}
                            {selectedLoc && (
                                <span className="sp-hours">
                                    🕐 {formatTime(selectedLoc.openingTime)} – {formatTime(selectedLoc.closingTime)}
                                </span>
                            )}
                            <div className="sp-info-actions">
                                {/* Refund Policy */}
                                {(store.refundPolicy || isOwner) && (
                                    <button className="sp-action-btn" onClick={() => setShowRefund(true)}>
                                        📋 Refund Policy
                                    </button>
                                )}
                                {/* Message Store */}
                                <Link to="/messaging" className="sp-action-btn">
                                    💬 Message Store
                                </Link>
                                {/* Store Forum — hidden (route commented out) */}
                            </div>
                        </div>

                        {/* Owner toolbar */}
                        {isOwner && (
                            <div className="sp-owner-toolbar">
                                <button className="sp-toolbar-btn" onClick={() => setShowNewSection(true)}>
                                    ＋ Add Section
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Custom Sections */}
                    {sections.map((sec, idx) => (
                        <StoreSection
                            key={sec.sectionId}
                            store={store}
                            section={sec}
                            isOwner={isOwner}
                            isFirst={idx === 0}
                            isLast={idx === sections.length - 1}
                            onMoveUp={() => handleMoveSection(idx, "up")}
                            onMoveDown={() => handleMoveSection(idx, "down")}
                            onDeleted={handleSectionDeleted}
                            onRenamed={handleSectionRenamed}
                        />
                    ))}

                    {/* All Products */}
                    <div className="sp-all-products-section">
                        <div className="sp-all-products-header">
                            <span className="sp-all-products-title">All Products</span>
                            {/* section search */}
                            <form className="sp-section-search"
                                onSubmit={e => { e.preventDefault(); setAllPage(1); setAllSearch(allSearchInput); }}>
                                <span style={{ color: "#94a3b8" }}>🔍</span>
                                <input
                                    value={allSearchInput}
                                    onChange={e => setAllSearchInput(e.target.value)}
                                    placeholder="Search products…"
                                />
                            </form>
                        </div>
                        <div className="sp-products-body">
                            {allLoading ? <p className="sp-empty">Loading…</p> : (
                                <div className="sp-products-grid">
                                    {allProducts.length === 0
                                        ? <p className="sp-empty">No products found.</p>
                                        : allProducts.map(p => <ProductCard key={p.id} product={p} />)
                                    }
                                </div>
                            )}
                        </div>
                        <div className="sp-pagination">
                            <button className="sp-page-btn" disabled={allPage === 1} onClick={() => setAllPage(p => p - 1)}>← Previous</button>
                            <span className="sp-page-num">{allPage}</span>
                            <button className="sp-page-btn" disabled={!allHasNext} onClick={() => setAllPage(p => p + 1)}>Next →</button>
                        </div>
                    </div>

                    {/* Store Reviews */}
                    <div className="sp-reviews-section">
                        <div className="sp-reviews-header">Store Reviews</div>
                        <div className="sp-reviews-list">
                            {revLoading && <p className="sp-empty">Loading…</p>}
                            {!revLoading && reviews.length === 0 && (
                                <p className="sp-empty">No reviews yet.</p>
                            )}
                            {reviews.map(r => (
                                <div key={r.reviewId} className="sp-review-item">
                                    <div className="sp-review-avatar">
                                        {(r.customerName || r.customerUserName || "?")[0].toUpperCase()}
                                    </div>
                                    <div className="sp-review-body">
                                        <div className="sp-review-top">
                                            <span className="sp-review-username">{r.customerName || r.customerUserName}</span>
                                            <Stars rating={Number(r.rating)} />
                                            <span className="sp-review-date">
                                                {new Date(r.reviewDate).toLocaleDateString()}
                                            </span>
                                        </div>
                                        {r.reviewText && <p className="sp-review-text">{r.reviewText}</p>}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="sp-pagination">
                            <button className="sp-page-btn"
                                disabled={revPrevStack.length === 0}
                                onClick={revPrevPage}>← Previous</button>
                            <button className="sp-page-btn"
                                disabled={!revHasMore}
                                onClick={revNextPage}>Next →</button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            {showBranding && (
                <BrandingModal
                    currentLogo={store.logoUrl}
                    currentBanner={store.bannerUrl}
                    onSave={handleBrandingSave}
                    onClose={() => setShowBranding(false)}
                />
            )}
            {showNewSection && (
                <SectionModal
                    existing={null}
                    maxOrder={sections.length > 0 ? sections[sections.length - 1].displayOrder : 0}
                    onSave={handleCreateSection}
                    onClose={() => setShowNewSection(false)}
                />
            )}
            {showRefund && (
                <RefundPolicyModal
                    policy={store.refundPolicy}
                    isOwner={isOwner}
                    onSave={handleRefundSave}
                    onDelete={handleRefundDelete}
                    onClose={() => setShowRefund(false)}
                />
            )}
        </>
    );
}
