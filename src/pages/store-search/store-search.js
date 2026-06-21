import { useState, useEffect } from "react";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import { useParams } from "react-router-dom";
import StoreCard from "../../common/store-card/StoreCard.js";
import "./store-search.style.css";
import { getStores } from "./API/StoreSearchService.js";
import NavBar from "../../common/Navbar/Navbar.js";

export default function StoreSearch() {
    const { user, logout } = useAuth();
    const { searchText } = useParams();
    const [filters, setFilters] = useState({
        Specialty: "",
        Latitude: "",
        Longitude: "",
        SortBy: "rating",
        SortAscending: false
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [hasNextPage, setHasNextPage] = useState(false);
    const [loading, setLoading] = useState(false);
    const [stores, setStores] = useState([]);

    useEffect(() => {
        async function fetch() {
            setLoading(true);
            try {
                const res = await getStores({
                    Name: searchText ?? "",
                    Specialty: filters.Specialty ?? "",
                    Latitude: filters.Latitude ? Number(filters.Latitude) : null,
                    Longitude: filters.Longitude ? Number(filters.Longitude) : null,
                    SortBy: filters.SortBy ?? "rating",
                    SortAscending: filters.SortAscending ?? false,
                    Page: Number(currentPage) || 1
                });
                setStores(res.stores ?? []);
                setHasNextPage(res.hasNextPage ?? false);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetch();
    }, [searchText, currentPage, filters]);

    function handleFilter(e) {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
        setCurrentPage(1);
    }

    return (
        <>
        <NavBar user={user} onLogout={logout} />
        <div className="product-search-page">
            <aside className="product-search-sidebar">
                <h3 className="product-search-sidebar-title">Filter & Sort the results</h3>
                <div className="product-search-filter-group">
                    <label className="product-search-label">Specialty</label>
                    <select name="Specialty" value={filters.Specialty} onChange={handleFilter} className="product-search-select full">
                        <option value="">All Specialties</option>
                        <option value="New">New</option>
                        <option value="Refurbished">Refurbished</option>
                        <option value="Accessories">Accessories</option>
                    </select>
                </div>
                <div className="product-search-filter-group">
                    <label className="product-search-label">Sort by</label>
                    <select name="SortBy" value={filters.SortBy} onChange={handleFilter} className="product-search-select full">
                        <option value="rating">Rating</option>
                        <option value="name">Name</option>
                    </select>
                </div>
                <div className="product-search-filter-group">
                    <label className="product-search-label">Order</label>
                    <select
                        name="SortAscending"
                        value={filters.SortAscending}
                        onChange={(e) => setFilters(prev => ({ ...prev, SortAscending: e.target.value === "true" }))}
                        className="product-search-select full"
                    >
                        <option value="false">Descending</option>
                        <option value="true">Ascending</option>
                    </select>
                </div>
            </aside>
            <main className="product-search-main">
                {loading ? <p className="product-search-empty">Loading...</p> : (
                    <div className="product-search-grid">
                        {stores.length === 0
                            ? <p className="product-search-empty">No stores found.</p>
                            : stores.map(store => <StoreCard key={store.id} store={store} />)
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
    </>);
}
