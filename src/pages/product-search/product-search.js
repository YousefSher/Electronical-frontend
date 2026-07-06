import { useState, useEffect,useRef } from "react";
import { useParams } from "react-router-dom";
import ProductCard from "../../common/item-card/ProductCard.js";
import "./product-search.style.css";
import { searchProducts, getStoreTrustScoreAndImage,getCategoryAndSubcategoriesList } from "./API/productSearchService.js";
import NavBar from "../../common/Navbar/Navbar.js";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import Alert from "../../common/alert/Alert.js";
export default function ProductSearch() {
    const { searchText, storeName } = useParams();
    const { user, logout } = useAuth();
    const [alertData,setAlertData] = useState(null);
    const [filters, setFilters] = useState({
        sortBy: "default",
        sortAscending: false,
        brands: [],
        categories: [],
        subCategories: [],
        minPrice: "",
        maxPrice: "",
        condition: "",
        storeName: "",
        includeOutOfStock: false
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]);
    const [loading, setLoading] = useState(false);
    const [storeInfo, setStoreInfo] = useState({});
    useEffect(() => {
        try{
            
            getCategoryAndSubcategoriesList()
            .then(data => setCategories(Array.isArray(data) ? data : data.items ?? data.categories ?? []))
            .catch(console.error);
        }catch (err) {
            setAlertData({ message: err.message || "Error setting category filter", statusCode: err.status || 500, id: Date.now() });
        }
    }, []);
    const selectedCategory = filters.categories?.[0] ?? "";

    const subCategories =
        categories.find(c => c.name === selectedCategory)?.children ?? [];
    useEffect(() => {
        async function fetch(){
            setLoading(true);
            try {
                const res = await searchProducts({
                    searchTerm: searchText ?? "",
                    page: currentPage,
                    pageSize: 10,
                    categories: filters.categories ?? [],
                    subCategories: filters.subCategories?.length > 0 ? filters.subCategories : [],
                    storeName: filters.storeName ?? "",
                    minPrice: filters.minPrice === "" ? null : Number(filters.minPrice),
                    maxPrice: filters.maxPrice === "" ? null : Number(filters.maxPrice),
                    brands: filters.brands ?? [],
                    includeOutOfStock: filters.includeOutOfStock ?? false,
                    sortBy: filters.sortBy ?? "price",
                    sortAscending: filters.sortAscending ?? false,
                    //condition: filters.condition === "all" ? "" : (filters.condition ?? "")
                    condition:"new"
                });
                setProducts(res.products ?? res.items ?? []);
                if(brands.length === 0 && res.brands?.length > 0) setBrands(res.brands);
                setTotalPages(res.totalPages ?? 1);
            } catch (err) {
                setAlertData({ message: err.message || "Error searching", statusCode: err.status || 500, id: Date.now() });
            } finally {
                setLoading(false);
            }
        }
        fetch();
    }, [searchText, storeName, currentPage, filters]);
    const fetchedStoreIds = useRef(new Set());

    useEffect(() => {
        const uniqueStoreIds = [...new Set(products.map(p => p.storeId).filter(Boolean))];
        uniqueStoreIds.forEach(storeId => {
            if (fetchedStoreIds.current.has(storeId)) return;
            fetchedStoreIds.current.add(storeId);
            getStoreTrustScoreAndImage(storeId)
                .then(data => setStoreInfo(prev => ({ 
                    ...prev, 
                    [storeId]: { score: data.score ?? 0, image: data.image ?? null } 
                })))
                .catch(err => setAlertData({ 
                    message: err.message || "Error getting trust score for a store", 
                    statusCode: err.status || 400, 
                    id: Date.now() 
                }));
        });
    }, [products]);
    function handleFilter(e) {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
        setCurrentPage(1);
    }
    function handleParentCategory(e) {
        setFilters(prev => ({
            ...prev,
            categories: e.target.value ? [e.target.value] : [],
            subCategories: []
        }));
        setCurrentPage(1);
    }
    // function handleCondition(val) {
    //     setFilters(prev => ({ ...prev, condition: val }));
    //     setCurrentPage(1);
    // }
    function handleSubCategory(e) {
        const value = e.target.value;

        setFilters(prev => ({
            ...prev,
            subCategories: value ? [value] : []
        }));

        setCurrentPage(1);
    }
    function handleAlert(message,status){
        setAlertData({ 
            message: message, 
            statusCode: status, 
            id: Date.now() 
        })
    }
    return (
        <>
            <NavBar user={user} onLogout={logout} />
            <div className="products-search-page">
                <aside className="products-search-sidebar">
                    <h3 className="products-search-sidebar-title">Filter & Sort the results</h3>
                    <div className="products-search-filter-group">
                        <label className="products-search-label">Categories</label>
                        <select name="category" value={filters.categories} onChange={handleParentCategory} className="products-search-select full">
                            <option value="">All Categories</option>
                            {categories.map(c => (
                                <option key={c.name} value={c.name}>{c.name}</option>
                            ))}
                        </select>
                        {subCategories.length > 0 && (
                            <>
                                <label className="products-search-label">Subcategory</label>
                                <select
                                    name="subCategory"
                                    value={filters.subCategories?.[0] ?? ""}
                                    onChange={handleSubCategory}
                                    className="products-search-select full"
                                >
                                    <option value="">All</option>

                                    {subCategories.map(c => (
                                        <option key={c.name} value={c.name}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </>
                        )}
                    </div>
                    <div className="products-search-filter-group brands-filter">
                        <h4>Brands</h4>
                        {brands.map((brand) => (
                            <label key={brand.name}>
                                <input
                                    type="checkbox"
                                    checked={filters.brands.includes(brand.name)}
                                    onChange={(e) => {
                                        setFilters(prev => ({
                                            ...prev,
                                            brands: e.target.checked
                                                ? [...prev.brands, brand.name]
                                                : prev.brands.filter(b => b !== brand.name)
                                        }));
                                    }}
                                />
                                {brand.name+" "}
                            </label>
                        ))}
                    </div>
                    <div className="products-search-filter-group">
                        <label className="products-search-label">Price range</label>
                        <div className="products-search-row">
                            <input name="minPrice" type="number" placeholder="Min" value={filters.minPrice} onChange={handleFilter} className="products-search-input" />
                            <input name="maxPrice" type="number" placeholder="Max" value={filters.maxPrice} onChange={handleFilter} className="products-search-input" />
                        </div>
                    </div>
                    {/* <div className="products-search-filter-group">
                        <label className="products-search-label">Condition</label>
                        <div className="products-search-condition-row">
                            {["all", "new", "refurbished"].map(c => (
                                <label key={c} className="products-search-radio-label">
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
                    </div> */}
                    <div className="products-search-filter-group">
                        <label className="products-search-label">Store Name</label>
                        <div className="products-search-condition-row">
                            <label className="products-search-radio-label">
                                <input
                                    type="text"
                                    value={filters.storeName}
                                    onChange={(e) => {
                                        setFilters(prev => ({ ...prev, storeName: e.target.value }));
                                        setCurrentPage(1);
                                    }}
                                />
                            </label>
                        </div>
                    </div>
                    <div className="products-search-filter-group">
                        <label className="products-search-radio-label">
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
                    <div className="products-search-filter-group">
                        <label className="products-search-label">Sort by</label>
                        <select name="sortBy" value={filters.sortBy} onChange={handleFilter} className="products-search-select full">
                            <option value="default">Relevance</option>
                            <option value="price">Price</option>
                            <option value="name">Name</option>
                            <option value="rating">Rating</option>
                            <option value="newest">Newest</option>
                        </select>
                    </div>
                    {filters.sortBy !== "default" && (
                    <div className="products-search-filter-group">
                        <label className="products-search-label">Order</label>
                        <select
                            name="sortAscending"
                            value={filters.sortAscending}
                            onChange={(e) => setFilters(prev => ({ ...prev, sortAscending: e.target.value === "true" }))}
                            className="products-search-select full"
                        >
                            <option value="false">Descending</option>
                            <option value="true">Ascending</option>
                        </select>
                    </div>
                    )}
                </aside>
                <main className="products-search-main">
                    {alertData && (
                        <Alert statusCode={alertData.statusCode} message={alertData.message} key={alertData.id} />
                    )}
                    {loading ? (
                        <p className="products-search-empty">Loading...</p>
                    ) : (
                        <div className="products-search-grid">
                            {products.length === 0
                                ? <p className="products-search-empty">No products found.</p>
                                : products.map(product => (
                                    <ProductCard key={product.id ?? product.productId} product={product} onAddToCart={true} 
                                    trustScore={storeInfo[product.storeId]?.score}
                                    storeImage={storeInfo[product.storeId]?.image}
                                    handleAlert={handleAlert}
                                    />
                                ))
                            }
                        </div>
                    )}
                    <div className="products-search-pagination">
                        <button
                            className="products-search-page-btn"
                            disabled={currentPage === 1 || loading}
                            onClick={() => setCurrentPage(p => p - 1)}
                        >
                            ← Previous
                        </button>
                        <span className="products-search-page-num">{currentPage} / {totalPages}</span>
                        <button
                            className="products-search-page-btn"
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