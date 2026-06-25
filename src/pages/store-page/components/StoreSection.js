import { useState, useEffect, useCallback } from "react";
import ProductCard from "../../../common/item-card/ProductCard.js";
import { AddProductModal } from "./StoreModals.js";
import {
    getSectionProducts,
    removeProductFromSection,
    updateSection,
    deleteSection,
    addProductToSection,
    updateProductOrderInSection,
} from "../API/storePageService.js";
import { SectionModal } from "./StoreModals.js";

const PAGE_SIZE = 8;

export default function StoreSection({
    store,
    section,         // { sectionId, sectionName, displayOrder }
    isOwner,
    isFirst,
    isLast,
    onMoveUp,
    onMoveDown,
    onDeleted,
    onRenamed,
}) {
    const [products, setProducts] = useState([]);
    const [page, setPage] = useState(1);
    const [hasNext, setHasNext] = useState(false);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [searchInput, setSearchInput] = useState("");
    const [showEdit, setShowEdit] = useState(false);
    const [showAdd, setShowAdd] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [reordering, setReordering] = useState(false);

    const fetchProducts = useCallback(async (p, s) => {
        setLoading(true);
        try {
            const data = await getSectionProducts(store.storeId, section.sectionId, p, PAGE_SIZE, s);
            setProducts(data?.products ?? []);
            setHasNext(data?.hasNextPage ?? false);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [store.storeId, section.sectionId]);

    useEffect(() => { fetchProducts(page, search); }, [page, search, fetchProducts]);

    function handleSearchSubmit(e) {
        e.preventDefault();
        setPage(1);
        setSearch(searchInput);
    }

    async function handleDelete() {
        if (!window.confirm(`Delete section "${section.sectionName}"?`)) return;
        setDeleting(true);
        try { await deleteSection(section.sectionId); onDeleted(section.sectionId); }
        catch (e) { alert(e.message); setDeleting(false); }
    }

    async function handleRemoveProduct(productId) {
        if (!window.confirm("Remove this product from the section?")) return;
        try {
            await removeProductFromSection(section.sectionId, productId);
            fetchProducts(page, search);
        } catch (e) { alert(e.message); }
    }

    async function handleSaveEdit(name, order) {
        await updateSection(section.sectionId, { sectionName: name, displayOrder: order });
        onRenamed(section.sectionId, name, order);
    }

    async function handleAddProduct(sid, productId) {
        await addProductToSection(sid, productId, products.length);
        fetchProducts(page, search);
    }

    async function handleReorderProduct(idx, direction) {
        const swapIdx = direction === "left" ? idx - 1 : idx + 1;
        if (swapIdx < 0 || swapIdx >= products.length) return;
        const a = products[idx];
        const b = products[swapIdx];
        const aAbsOrder = (page - 1) * PAGE_SIZE + idx;
        const bAbsOrder = (page - 1) * PAGE_SIZE + swapIdx;
        const newProducts = [...products];
        newProducts[idx] = b;
        newProducts[swapIdx] = a;
        setProducts(newProducts);

        setReordering(true);
        try {
            await Promise.all([
                updateProductOrderInSection(section.sectionId, a.id || a.productId, bAbsOrder),
                updateProductOrderInSection(section.sectionId, b.id || b.productId, aAbsOrder),
            ]);

        } catch (e) {
            alert(e.message);
            setProducts(products);
        } finally {
            setReordering(false);
        }
    }

    return (
        <div className="sp-section">
            {/* Section header */}
            <div className="sp-section-header">
                <span className="sp-section-name">{section.sectionName}</span>

                {/* Search within section */}
                <form className="sp-section-search" onSubmit={handleSearchSubmit}>
                    <span style={{ color: "#94a3b8" }}>🔍</span>
                    <input
                        value={searchInput}
                        onChange={e => setSearchInput(e.target.value)}
                        placeholder="Search within section"
                    />
                </form>

                {/* Owner controls */}
                {isOwner && (
                    <>
                        <button className="sp-icon-btn" title="Edit section" onClick={() => setShowEdit(true)}>✏️</button>
                        <button className="sp-icon-btn danger" title="Delete section"
                            onClick={handleDelete} disabled={deleting}>🗑</button>
                        <div className="sp-move-btns">
                            <button className="sp-move-btn" disabled={isFirst} onClick={onMoveUp} title="Move up">↑ Up</button>
                            <span style={{ fontSize: "0.72rem", color: "#cbd5e1" }}>|</span>
                            <button className="sp-move-btn" disabled={isLast} onClick={onMoveDown} title="Move down">Down ↓</button>
                        </div>
                    </>
                )}
            </div>

            {/* Products */}
            <div className="sp-products-body">
                {loading ? (
                    <p className="sp-empty">Loading…</p>
                ) : (
                    <div className="sp-products-grid">
                        {/* Add-product tile (owner only) */}
                        {isOwner && (
                            <div className="sp-add-product-tile" onClick={() => setShowAdd(true)}>
                                <span className="sp-add-tile-icon">＋</span>
                                Add a product to the section
                            </div>
                        )}
                        {products.map((product, idx) => (
                            <div key={product.id || product.productId} style={{ position: "relative" }} className="sp-product-remove-wrap">
                                {isOwner && (
                                    <>
                                        {/* Left/Right Reorder Controls */}
                                        <div style={{ position: "absolute", top: 8, left: 8, display: "flex", gap: "4px", zIndex: 10 }}>
                                            <button
                                                onClick={() => handleReorderProduct(idx, "left")}
                                                disabled={reordering || (idx === 0 && page === 1)}
                                                className="sp-icon-btn"
                                                title="Move Left"
                                                style={{
                                                    background: "white",
                                                    border: "1px solid #e2e8f0",
                                                    boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                                                    borderRadius: "4px",
                                                    padding: "4px 8px",
                                                    cursor: (reordering || (idx === 0 && page === 1)) ? "not-allowed" : "pointer",
                                                    opacity: (idx === 0 && page === 1) ? 0.5 : 1,
                                                    color: "#64748b"
                                                }}
                                            >
                                                ◀
                                            </button>
                                            <button
                                                onClick={() => handleReorderProduct(idx, "right")}
                                                disabled={reordering || idx === products.length - 1}
                                                className="sp-icon-btn"
                                                title="Move Right"
                                                style={{
                                                    background: "white",
                                                    border: "1px solid #e2e8f0",
                                                    boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                                                    borderRadius: "4px",
                                                    padding: "4px 8px",
                                                    cursor: (reordering || idx === products.length - 1) ? "not-allowed" : "pointer",
                                                    opacity: (idx === products.length - 1) ? 0.5 : 1,
                                                    color: "#64748b"
                                                }}
                                            >
                                                ▶
                                            </button>
                                        </div>

                                        {/* Remove Product Control */}
                                        <button
                                            className="sp-icon-btn danger"
                                            title="Remove from section"
                                            onClick={() => handleRemoveProduct(product.id || product.productId)}
                                            style={{
                                                position: "absolute",
                                                top: 8,
                                                right: 8,
                                                zIndex: 10,
                                                background: "white",
                                                border: "1px solid #fee2e2",
                                                boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                                                borderRadius: "50%",
                                                width: "24px",
                                                height: "24px",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                cursor: "pointer",
                                                color: "#ef4444",
                                                fontSize: "0.8rem",
                                                padding: 0
                                            }}
                                        >
                                            ✕
                                        </button>
                                    </>
                                )}
                                {/* Ensure you pass the mode="owner" to hide the rating circles! */}
                                <ProductCard product={product} mode="owner" />
                            </div>
                        ))}
                        {products.length === 0 && !isOwner && (
                            <p className="sp-empty">No products in this section yet.</p>
                        )}
                    </div>
                )}
            </div>

            {/* Pagination */}
            <div className="sp-pagination">
                <button className="sp-page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Previous</button>
                <span className="sp-page-num">{page}</span>
                <button className="sp-page-btn" disabled={!hasNext} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>

            {/* Modals */}
            {showEdit && (
                <SectionModal
                    existing={section}
                    maxOrder={section.displayOrder}
                    onSave={handleSaveEdit}
                    onClose={() => setShowEdit(false)}
                />
            )}
            {showAdd && (
                <AddProductModal
                    sectionId={section.sectionId}
                    onAdd={handleAddProduct}
                    onClose={() => setShowAdd(false)}
                />
            )}
        </div>
    );
}