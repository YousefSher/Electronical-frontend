import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import ProductCard from "../../common/item-card/ProductCard.js";
import "./product-search.style.css";
import { searchProducts } from "./API/productSearchService.js";
import NavBar from "../../common/Navbar/Navbar.js";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
export default function ProductSearch() {
    const { searchText, storeName } = useParams();
    const [filters, setFilters] = useState({
        category: "",
        //subCategory: "",
        brand: "",
        priceMin: "",
        priceMax: "",
        condition: "",
        includeOutOfStock: false,
        sortBy: "price",
        sortAscending: false,
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]);
    const [hasNextPage, setHasNextPage] = useState(false);
    const [loading, setLoading] = useState(false);
    const {user,logout} = useAuth();
    useEffect(() => {
        async function fetch() {
            setLoading(true);
            try {
                const { products, categories, brands } = await searchProducts({
                    SearchTerm:searchText?? "",
                    Page:currentPage,
                    PageSize:10,
                    Category:filters.category?? "",
                    StoreName:storeName?? "",
                    //subCategories:filters.subCategories? [filters.subCategories] : [],
                    MinPrice:filters.priceMin?? "",
                    MaxPrice:filters.priceMax?? "",
                    Brands:filters.brands ? [filters.brand] : [],
                    IncludeOutOfStock: filters.includeOutOfStock ?? false,
                    SortBy:filters.sortBy?? "price",
                    SortAscending:filters.sortAscending?? false,
                    Condition:filters.condition?? "",
                });
                setProducts(products ?? []);
                setCategories(categories ?? []);
                setBrands(brands ?? []);
                setHasNextPage(hasNextPage ?? false);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetch();
    }, [searchText, storeName, currentPage, filters]);

    function handleFilter(e) {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
        setCurrentPage(1);
    }

    function handleCondition(val) {
        setFilters(prev => ({ ...prev, condition: val }));
        setCurrentPage(1);
    }

    return (
        <>
        <NavBar user={user} onLogout={logout} />
        <div className="product-search-page">
            <aside className="product-search-sidebar">
                <h3 className="product-search-sidebar-title">Filter & Sort the results</h3>

                <div className="product-search-filter-group">
                    <label className="product-search-label">Category</label>
                    <div className="product-search-row">
                        <select name="category" value={filters.category} onChange={handleFilter} className="product-search-select">
                            <option value="">Category</option>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                        {/* <select name="subCategory" value={filters.subCategory} onChange={handleFilter} className="product-search-select">
                            <option value="">Sub-Category</option>
                        </select> */}
                    </div>
                </div>

                <div className="product-search-filter-group">
                    <label className="product-search-label">Brand</label>
                    <select name="brand" value={filters.brand} onChange={handleFilter} className="product-search-select full">
                        <option value="">Brand</option>
                        {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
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
                                <input type="radio" name="condition" checked={filters.condition === c} onChange={() => handleCondition(c)} />
                                <span>{c.charAt(0).toUpperCase() + c.slice(1)}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </aside>

            <main className="product-search-main">
                {loading ? <p className="product-search-empty">Loading...</p> : (
                    <div className="product-search-grid">
                        {products.length === 0
                            ? <p className="product-search-empty">No products found.</p>
                            : products.map(product => <ProductCard key={product.id} product={product} />)
                        }
                    </div>
                )}

                <div className="product-search-pagination">
                    <button className="product-search-page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>← Previous</button>
                    <span className="product-search-page-num">{currentPage}</span>
                    <button className="product-search-page-btn" disabled={!hasNextPage} onClick={() => setCurrentPage(p => p + 1)}>Next →</button>
                </div>
            </main>
        </div>
        </>
    );
}