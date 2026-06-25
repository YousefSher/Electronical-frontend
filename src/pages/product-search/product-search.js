import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import ProductCard from "../../common/item-card/ProductCard.js";
import "./product-search.style.css";
import { searchProducts, getStoreTrustScore,getCategoryAndSubcategoriesList } from "./API/productSearchService.js";
import NavBar from "../../common/Navbar/Navbar.js";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";

export default function ProductSearch() {
    const { searchText, storeName } = useParams();
    const { user, logout } = useAuth();

    const [filters, setFilters] = useState({
        category: "",
        subCategory: "",
        brand: "",
        priceMin: "",
        priceMax: "",
        condition: "",
        includeOutOfStock: false,
        sortBy: "price",
        sortAscending: false,
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]);
    const [loading, setLoading] = useState(false);
    const [trustScores, setTrustScores] = useState({});
    useEffect(() => {
        getCategoryAndSubcategoriesList()
            .then(setCategories)
            .catch(console.error);
    }, []);
    const subCategories = categories.find(c => c.name === filters.category)?.children ?? [];
    useEffect(() => {
        async function fetch() {
            setLoading(true);
            try {
                const res = await searchProducts({
                    searchTerm: searchText ?? "",
                    page: currentPage,
                    pageSize: 10,
                    category: filters.category ?? "",
                    subCategories: filters.subCategory ? [filters.subCategory] : [],
                    storeName: storeName ?? "",
                    minPrice: filters.priceMin || null,
                    maxPrice: filters.priceMax || null,
                    brands: filters.brand ? [filters.brand] : [],
                    includeOutOfStock: filters.includeOutOfStock ?? false,
                    sortBy: filters.sortBy ?? "price",
                    sortAscending: filters.sortAscending ?? false,
                    condition: filters.condition === "all" ? "" : (filters.condition ?? ""),
                });
                setProducts(res.products ?? res.items ?? []);
                setBrands(res.brands ?? []);
                setTotalPages(res.totalPages ?? 1);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetch();
    }, [searchText, storeName, currentPage, filters]);
    useEffect(() => {
        const uniqueStoreIds = [...new Set(products.map(p => p.storeId).filter(Boolean))];
        uniqueStoreIds.forEach(storeId => {
            if (trustScores[storeId] !== undefined) return; // already fetched, skip
            getStoreTrustScore(storeId)
                .then(score => setTrustScores(prev => ({ ...prev, [storeId]: score })))
                .catch(() => setTrustScores(prev => ({ ...prev, [storeId]: 0 })));
        });
    }, [products, trustScores]);
    function handleFilter(e) {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
        setCurrentPage(1);
    }
    function handleParentCategory(e) {
        setFilters(prev => ({ ...prev, category: e.target.value, subCategory: "" }));
        setCurrentPage(1);
    }
    function handleCondition(val) {
        setFilters(prev => ({ ...prev, condition: val }));
        setCurrentPage(1);
    }
    function handleCart(product) {
        console.log("Add to cart:", product);
    }

    return (
        <>
            <NavBar user={user} onLogout={logout} />
            <div className="product-search-page">
                <aside className="product-search-sidebar">
                    <h3 className="product-search-sidebar-title">Filter & Sort the results</h3>
                    <div className="product-search-filter-group">
                        <label className="product-search-label">Category</label>
                        <select name="category" value={filters.category} onChange={handleParentCategory} className="product-search-select full">
                            <option value="">All Categories</option>
                            {categories.map(c => (
                                <option key={c.name} value={c.name}>{c.name}</option>
                            ))}
                        </select>
                        {subCategories.length > 0 && (
                            <>
                                <label className="product-search-label">Subcategory</label>
                                <select name="subCategory" value={filters.subCategory} onChange={handleFilter} className="product-search-select full">
                                    <option value="">All</option>
                                    {subCategories.map(c => (
                                        <option key={c.name} value={c.name}>{c.name}</option>
                                    ))}
                                </select>
                            </>
                        )}
                    </div>
                    <div className="product-search-filter-group">
                        <label className="product-search-label">Brand</label>
                        <select name="brand" value={filters.brand} onChange={handleFilter} className="product-search-select full">
                            <option value="">All Brands</option>
                            {brands.map(b => (
                                <option key={b.name ?? b} value={b.name ?? b}>{b.name ?? b}</option>
                            ))}
                        </select>
                    </div>
                    <div className="product-search-filter-group">
                        <label className="product-search-label">Price range</label>
                        <div className="product-search-row">
                            <input name="priceMin" type="number" placeholder="Min" value={filters.priceMin} onChange={handleFilter} className="product-search-input" />
                            <input name="priceMax" type="number" placeholder="Max" value={filters.priceMax} onChange={handleFilter} className="product-search-input" />
                        </div>
                    </div>
                    <div className="product-search-filter-group">
                        <label className="product-search-label">Condition</label>
                        <div className="product-search-condition-row">
                            {["all", "new", "refurbished"].map(c => (
                                <label key={c} className="product-search-radio-label">
                                    <input
                                        type="radio"
                                        name="condition"
                                        checked={filters.condition === c || (c === "all" && filters.condition === "")}
                                        onChange={() => handleCondition(c === "all" ? "" : c)}
                                    />
                                    <span>{c.charAt(0).toUpperCase() + c.slice(1)}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                    <div className="product-search-filter-group">
                        <label className="product-search-radio-label">
                            <input
                                type="checkbox"
                                checked={filters.includeOutOfStock}
                                onChange={(e) => {
                                    setFilters(prev => ({ ...prev, includeOutOfStock: e.target.checked }));
                                    setCurrentPage(1);
                                }}
                            />
                            <span>Include out of stock</span>
                        </label>
                    </div>
                    <div className="product-search-filter-group">
                        <label className="product-search-label">Sort by</label>
                        <select name="sortBy" value={filters.sortBy} onChange={handleFilter} className="product-search-select full">
                            <option value="price">Price</option>
                            <option value="name">Name</option>
                            <option value="rating">Rating</option>
                        </select>
                    </div>
                    <div className="product-search-filter-group">
                        <label className="product-search-label">Order</label>
                        <select
                            name="sortAscending"
                            value={filters.sortAscending}
                            onChange={(e) => setFilters(prev => ({ ...prev, sortAscending: e.target.value === "true" }))}
                            className="product-search-select full"
                        >
                            <option value="false">Descending</option>
                            <option value="true">Ascending</option>
                        </select>
                    </div>
                </aside>
                <main className="product-search-main">
                    {loading ? (
                        <p className="product-search-empty">Loading...</p>
                    ) : (
                        <div className="product-search-grid">
                            {products.length === 0
                                ? <p className="product-search-empty">No products found.</p>
                                : products.map(product => (
                                    <ProductCard key={product.id ?? product.productId} product={product} onAddToCart={() => handleCart(product)} trustScore={trustScores[product.storeId] ?? null}/>
                                ))
                            }
                        </div>
                    )}
                    <div className="product-search-pagination">
                        <button
                            className="product-search-page-btn"
                            disabled={currentPage === 1 || loading}
                            onClick={() => setCurrentPage(p => p - 1)}
                        >
                            ← Previous
                        </button>
                        <span className="product-search-page-num">{currentPage} / {totalPages}</span>
                        <button
                            className="product-search-page-btn"
                            disabled={currentPage >= totalPages || loading}
                            onClick={() => setCurrentPage(p => p + 1)}
                        >
                            Next →
                        </button>
                    </div>
                </main>
            </div>
        </>
    );
}