
import { useState } from "react";
import { useParams } from "react-router-dom";
import ProductCard from "../../common/item-card/ProductCard.js";
import "./product-search.style.css";
import { getProducts} from "./marketplaceService";
export default function ProductSearch() {
    const { searchText } = useParams();
    const [filters, setFilters] = useState({
        category: "",
        subCategory: "",
        brand: "",
        priceMin: "",
        priceMax: "",
        condition: "all"
    });
    const [currentPage, setCurrentPage] = useState(1);
    const totalPages = 68;
    getProducts({
            searchTerm:searchText?? "",
            page:currentPage?? 1,
            pageSize:10,
            category:filters.category ?? "",
            storeName:params.storeName?? "",
            subCategories:filters.subCategory ?? [],
            minPrice:filters.priceMin ?? "",
            maxPrice:filters.priceMax ?? "",
            brands:filters.brand ?? [],
            includeOutOfStock:false,
            sortBy:"price",
            sortAscending:false,
            condition:filters.condition ?? "",
            sectionId:params.sectionId?? "",
        });
    const products = [];
    const categories = [];
    const brands = [];

    function handleFilter(e) {
        const { name, value } = e.target;
        setFilters((prev) => ({ ...prev, [name]: value }));
        setCurrentPage(1);
    }

    function handleCondition(val) {
        setFilters((prev) => ({ ...prev, condition: val }));
        setCurrentPage(1);
    }

    function buildPageNumbers() {
        const pages = [];
        if (totalPages <= 7) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            pages.push(1, 2, 3);
            if (currentPage > 4) pages.push("...");
            if (currentPage > 3 && currentPage < totalPages - 2) pages.push(currentPage);
            if (currentPage < totalPages - 3) pages.push("...");
            pages.push(totalPages - 1, totalPages);
        }
        return [...new Set(pages)];
    }

    return (
        <div className="mp-page">
            {/* ── Sidebar ── */}
            <aside className="mp-sidebar">
                <h3 className="mp-sidebar-title">Filter &amp; Sort the results</h3>

                <div className="mp-filter-group">
                    <label className="mp-label">Category &amp; Sub-category</label>
                    <div className="mp-row">
                        <select name="category" value={filters.category} onChange={handleFilter} className="mp-select">
                            <option value="">Category</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                        <select name="subCategory" value={filters.subCategory} onChange={handleFilter} className="mp-select">
                            <option value="">Sub-Category</option>
                        </select>
                    </div>
                </div>

                <div className="mp-filter-group">
                    <label className="mp-label">Brand</label>
                    <select name="brand" value={filters.brand} onChange={handleFilter} className="mp-select full">
                        <option value="">Brand</option>
                        {brands.map((b) => (
                            <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                    </select>
                </div>

                <div className="mp-filter-group">
                    <label className="mp-label">Price range</label>
                    <div className="mp-row">
                        <input
                            name="priceMin"
                            type="number"
                            placeholder="Min"
                            value={filters.priceMin}
                            onChange={handleFilter}
                            className="mp-input"
                        />
                        <input
                            name="priceMax"
                            type="number"
                            placeholder="Max"
                            value={filters.priceMax}
                            onChange={handleFilter}
                            className="mp-input"
                        />
                    </div>
                </div>

                <div className="mp-filter-group">
                    <label className="mp-label">Condition</label>
                    <div className="mp-condition-row">
                        {["all", "new", "refurbished"].map((c) => (
                            <label key={c} className="mp-radio-label">
                                <input
                                    type="radio"
                                    name="condition"
                                    checked={filters.condition === c}
                                    onChange={() => handleCondition(c)}
                                />
                                <span>{c.charAt(0).toUpperCase() + c.slice(1)}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </aside>
            <main className="mp-main">
                <div className="mp-grid">
                    {products.length === 0 ? (
                        <p className="mp-empty">No products found.</p>
                    ) : (
                        products.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))
                    )}
                </div>
                <div className="mp-pagination">
                    <button
                        className="mp-page-btn"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage((p) => p - 1)}
                    >
                        ← Previous
                    </button>

                    {buildPageNumbers().map((p, i) =>
                        p === "..." ? (
                            <span key={`ellipsis-${i}`} className="mp-ellipsis">...</span>
                        ) : (
                            <button
                                key={p}
                                className={`mp-page-btn ${currentPage === p ? "active" : ""}`}
                                onClick={() => setCurrentPage(p)}
                            >
                                {p}
                            </button>
                        )
                    )}

                    <button
                        className="mp-page-btn"
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage((p) => p + 1)}
                    >
                        Next →
                    </button>
                </div>
            </main>
        </div>
    );
}
