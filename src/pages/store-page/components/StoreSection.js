import { useState, useEffect, useCallback } from "react";
import ProductCard from "../../../common/item-card/ProductCard.js";
import { AddProductModal } from "./StoreModals.js";
import {
    getSectionProducts,
    removeProductFromSection,
    updateSection,
    deleteSection,
    addProductToSection,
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
    const [products,    setProducts]    = useState([]);
    const [page,        setPage]        = useState(1);
    const [hasNext,     setHasNext]     = useState(false);
    const [loading,     setLoading]     = useState(true);
    const [search,      setSearch]      = useState("");
    const [searchInput, setSearchInput] = useState("");
    const [showEdit,    setShowEdit]    = useState(false);
    const [showAdd,     setShowAdd]     = useState(false);
    const [deleting,    setDeleting]    = useState(false);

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
                        {products.map(product => (
                            <div key={product.id} className="sp-product-remove-wrap">
                                {isOwner && (
                                    <button className="sp-remove-product-btn"
                                        title="Remove from section"
                                        onClick={() => handleRemoveProduct(product.id)}>✕</button>
                                )}
                                <ProductCard product={product} />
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
