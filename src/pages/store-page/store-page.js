import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import NavBar from "../../common/Navbar/Navbar.js";
import ProductCard from "../../common/item-card/ProductCard.js";
import StoreSection from "./components/StoreSection.js";
import { BrandingModal, SectionModal, RefundPolicyModal, ImportProductsModal } from "./components/StoreModals.js";
import { ProductManagementModal } from "./components/ProductManagementModal.js";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import defaultStoreImg from "../../assets/images/default-store-img.jpg";
import defaultProductImg from "../../assets/images/default-product-img.png";
import {
    getStorePage,
    getStoreReviews,
    getAllStoreProducts,
    updateStoreBranding,
    updateRefundPolicy,
    deleteRefundPolicy,
    createSection,
    updateSection,
    deleteProduct,
    getMyProducts
} from "./API/storePageService.js";
import "./store-page.style.css";

const ALL_PAGE_SIZE = 8;
const REV_PAGE_SIZE = 5;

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
    const [store, setStore] = useState(null);
    const [sections, setSections] = useState([]); // sorted by displayOrder
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    /* all products */
    const [allProducts, setAllProducts] = useState([]);
    const [allPage, setAllPage] = useState(1);
    const [allHasNext, setAllHasNext] = useState(false);
    const [allSearch, setAllSearch] = useState("");
    const [allSearchInput, setAllSearchInput] = useState("");
    const [allLoading, setAllLoading] = useState(false);

    /* inventory (owner only) */
    const [inventory, setInventory] = useState([]);
    const [invPage, setInvPage] = useState(1);
    const [invTotalPages, setInvTotalPages] = useState(1);
    const [invLoading, setInvLoading] = useState(false);
    const [viewMode, setViewMode] = useState("public"); // "public" or "inventory"

    /* reviews */
    const [reviews, setReviews] = useState([]);
    const [revHasMore, setRevHasMore] = useState(false);
    const [revNextCursor, setRevNextCursor] = useState({ date: null, id: null });
    const [revPrevStack, setRevPrevStack] = useState([]); // stack of {date,id} cursors for back
    const [revCurCursor, setRevCurCursor] = useState({ date: null, id: null }); // current page cursor
    const [revLoading, setRevLoading] = useState(false);

    /* modals */
    const [showBranding, setShowBranding] = useState(false);
    const [showNewSection, setShowNewSection] = useState(false);
    const [showRefund, setShowRefund] = useState(false);
    const [manageProduct, setManageProduct] = useState(null); // null = closed, {} = new, {Id...} = edit
    const [showImport, setShowImport] = useState(false);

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

    /* ── Load inventory (owner only) ─────────────────────────────────── */
    const fetchInventory = useCallback(async (page) => {
        if (!isOwner) return;
        setInvLoading(true);
        try {
            const data = await getMyProducts(page, 10);
            setInventory(data?.items || data?.Items || []);
            setInvTotalPages(data?.totalPages || data?.TotalPages || 1);
        } catch (e) { console.error(e); }
        finally { setInvLoading(false); }
    }, [isOwner]);

    useEffect(() => {
        if (isOwner && viewMode === "inventory") {
            fetchInventory(invPage);
        }
    }, [isOwner, viewMode, invPage, fetchInventory]);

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
        const aOrder = updated[idx].displayOrder;
        const bOrder = updated[swapIdx].displayOrder;
        // swap display orders
        updated[idx] = { ...updated[idx], displayOrder: bOrder };
        updated[swapIdx] = { ...updated[swapIdx], displayOrder: aOrder };
        setSections([...updated].sort((a, b) => a.displayOrder - b.displayOrder));
        try {
            await Promise.all([
                updateSection(updated[idx].sectionId, { displayOrder: bOrder }),
                updateSection(updated[swapIdx].sectionId, { displayOrder: aOrder }),
            ]);
        } catch (e) { alert(e.message); }
    }

    /* ── Branding save ───────────────────────────────────────────────── */
    async function handleBrandingSave(logoFile, bannerFile) {
        const result = await updateStoreBranding(logoFile, bannerFile);
        setStore(prev => ({
            ...prev,
            logoUrl: result?.logoUrl ?? (logoFile ? URL.createObjectURL(logoFile) : prev.logoUrl),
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

    /* ── Product mutations ───────────────────────────────────────────── */
    async function handleDeleteProduct(prod) {
        if (!window.confirm(`Are you sure you want to delete ${prod.ProductName || prod.name}?`)) return;
        try {
            await deleteProduct(prod.Id || prod.id);
            setAllProducts(prev => prev.filter(p => (p.Id || p.id) !== (prod.Id || prod.id)));
            setInventory(prev => prev.filter(p => (p.Id || p.id) !== (prod.Id || prod.id)));
        } catch (e) {
            alert(e.message);
        }
    }

    /* ── Render guards ───────────────────────────────────────────────── */
    if (loading) return <><NavBar user={user} onLogout={logout} /><div className="sp-loading">Loading store…</div></>;
    if (error) return <><NavBar user={user} onLogout={logout} /><div className="sp-error"><span>⚠ {error}</span></div></>;
    if (!store) return null;

    const selectedLoc = store.locations?.[selectedLocIdx];
    const hasBadges = store.badges?.length > 0;
    const hasTrust = store.trustScore > 0;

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
                                {/* Message Store — only if not owner */}
                                {!isOwner && (
                                    <Link to={`/messaging?with=${store.ownerUserId}&storeName=${encodeURIComponent(store.name)}&storeLogo=${encodeURIComponent(store.logoUrl || "")}`} className="sp-action-btn">
                                        💬 Message Store
                                    </Link>
                                )}
                                {/* Store Forum — hidden (route commented out) */}
                            </div>
                        </div>

                        {/* Owner toolbar */}
                        {isOwner && (
                            <div className="sp-owner-toolbar">
                                <button className="sp-toolbar-btn" onClick={() => setShowNewSection(true)}>
                                    ＋ Add Section
                                </button>
                                <button className="sp-toolbar-btn" onClick={() => setManageProduct({})}>
                                    📦 Add Product
                                </button>
                                <button className="sp-toolbar-btn" onClick={() => setShowImport(true)}>
                                    ⬆ Import Products
                                </button>
                                <button className="sp-toolbar-btn" onClick={() => setViewMode(v => v === "public" ? "inventory" : "public")}>
                                    {viewMode === "public" ? "📋 Manage Inventory" : "🏪 View Public Store"}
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

                    {/* Inventory View (Owner Only) */}
                    {isOwner && viewMode === "inventory" && (
                        <div className="sp-all-products-section">
                            <div className="sp-all-products-header">
                                <span className="sp-all-products-title">Inventory Management</span>
                            </div>
                            <div className="sp-products-body">
                                {invLoading ? <p className="sp-empty">Loading inventory…</p> : (
                                    <div style={{ overflowX: "auto" }}>
                                        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", background: "#fff", borderRadius: "8px", overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                                            <thead style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0" }}>
                                                <tr>
                                                    <th style={{ padding: "12px 16px" }}>Image</th>
                                                    <th style={{ padding: "12px 16px" }}>Product Name</th>
                                                    <th style={{ padding: "12px 16px" }}>Condition</th>
                                                    <th style={{ padding: "12px 16px" }}>Price</th>
                                                    <th style={{ padding: "12px 16px" }}>Stock</th>
                                                    <th style={{ padding: "12px 16px" }}>Added</th>
                                                    <th style={{ padding: "12px 16px", textAlign: "right" }}>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {inventory.length === 0 ? (
                                                    <tr><td colSpan="7" style={{ padding: "24px", textAlign: "center", color: "#64748b" }}>No products in inventory.</td></tr>
                                                ) : (
                                                    inventory.map(p => (
                                                        <tr key={p.Id || p.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                                                            <td style={{ padding: "12px 16px" }}>
                                                                <img src={p.ProductImage || p.productImage || defaultProductImg} alt={p.ProductName || p.productName} style={{ width: "48px", height: "48px", objectFit: "cover", borderRadius: "6px" }} />
                                                            </td>
                                                            <td style={{ padding: "12px 16px", fontWeight: "500", color: "#0f172a" }}>{p.ProductName || p.productName}</td>
                                                            <td style={{ padding: "12px 16px" }}>
                                                                <span style={{ padding: "4px 8px", background: "#e0f2fe", color: "#0369a1", borderRadius: "12px", fontSize: "0.8rem", fontWeight: "bold" }}>
                                                                    {p.ProductCondition || p.productCondition}
                                                                </span>
                                                            </td>
                                                            <td style={{ padding: "12px 16px", fontWeight: "bold", color: "#10b981" }}>EGP {p.Price || p.price}</td>
                                                            <td style={{ padding: "12px 16px" }}>
                                                                <span style={{ color: (p.Stock || p.stock) > 0 ? "#334155" : "#ef4444", fontWeight: (p.Stock || p.stock) > 0 ? "normal" : "bold" }}>
                                                                    {p.Stock || p.stock}
                                                                </span>
                                                            </td>
                                                            <td style={{ padding: "12px 16px", color: "#64748b", fontSize: "0.9rem" }}>
                                                                {new Date(p.CreatedDate || p.createdDate).toLocaleDateString()}
                                                            </td>
                                                            <td style={{ padding: "12px 16px", textAlign: "right" }}>
                                                                <button onClick={() => setManageProduct(p)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.1rem", marginRight: "8px" }} title="Edit">✏️</button>
                                                                <button onClick={() => handleDeleteProduct(p)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.1rem" }} title="Delete">🗑</button>
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                            <div className="sp-pagination">
                                <button className="sp-page-btn" disabled={invPage === 1} onClick={() => setInvPage(p => p - 1)}>← Previous</button>
                                <span className="sp-page-num">Page {invPage} of {invTotalPages}</span>
                                <button className="sp-page-btn" disabled={invPage >= invTotalPages} onClick={() => setInvPage(p => p + 1)}>Next →</button>
                            </div>
                        </div>
                    )}



                    {/* All Products (Public View) */}
                    {viewMode === "public" && (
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
                                            : allProducts.map(p => (
                                                <div key={p.id || p.Id} style={{ position: "relative" }}>
                                                    <ProductCard product={p} />
                                                    {isOwner && (
                                                        <div style={{ position: "absolute", top: 8, right: 8, display: "flex", gap: "4px" }}>
                                                            <button onClick={() => setManageProduct(p)} className="sp-icon-btn" style={{ background: "white", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}>✏️</button>
                                                            <button onClick={() => handleDeleteProduct(p)} className="sp-icon-btn danger" style={{ background: "white", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}>🗑</button>
                                                        </div>
                                                    )}
                                                </div>
                                            ))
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
                    )}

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
            {manageProduct && (
                <ProductManagementModal
                    existingProduct={Object.keys(manageProduct).length > 0 ? manageProduct : null}
                    onClose={() => setManageProduct(null)}
                    onSave={(savedProduct) => {
                        setManageProduct(null);
                        fetchAllProducts(allPage, allSearch); // reload public products
                        if (viewMode === "inventory") fetchInventory(invPage); // reload inventory
                    }}
                />
            )}
            {showImport && (
                <ImportProductsModal
                    onClose={() => setShowImport(false)}
                    onImported={() => {
                        fetchAllProducts(allPage, allSearch); // reload public products
                        if (viewMode === "inventory") fetchInventory(invPage); // reload inventory
                    }}
                />
            )}
        </>
    );
}