import { useState, useEffect } from "react";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import { useParams } from "react-router-dom";
import StoreCard from "../../common/store-card/StoreCard.js";
import "./store-search.style.css";
import { getStores } from "./API/StoreSearchService.js";
import NavBar from "../../common/Navbar/Navbar.js";
import {LocationPicker} from "./API/map/location-picker.js";

export default function StoreSearch() {
    const { user, logout } = useAuth();
    const { searchText } = useParams();
    const [filters, setFilters] = useState({
        Specialty:"",
        MinRating:"",
        Latitude:"",
        Longitude:"",
        SortBy:"default",
        SortAscending: false,
    });
    const [currentPage,setCurrentPage]= useState(1);
    const [totalPages,setTotalPages]= useState(1);
    const [loading,setLoading]= useState(false);
    const [stores,setStores]= useState([]);
    const [mapOpen,setMapOpen]= useState(false);

    useEffect(() => {
        async function fetchStores() {
            setLoading(true);
            try {
                const res = await getStores({
                    name:searchText?? "",
                    specialty:filters.Specialty  ?? "",
                    minRating:filters.MinRating  ? Number(filters.MinRating) : null,
                    latitude:filters.Latitude   ? Number(filters.Latitude)  : null,
                    longitude:filters.Longitude  ? Number(filters.Longitude) : null,
                    sortBy:filters.SortBy     ?? "rating",
                    sortAscending: filters.SortAscending ?? false,
                    page:currentPage,
                });
                setStores(res.items ?? []);
                setTotalPages(res.totalPages ?? 1);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetchStores();
    }, [searchText, currentPage, filters]);

    function handleFilter(e) {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
        setCurrentPage(1);
    }
    function setFilterLocation(location) {
        setFilters(prev => ({
            ...prev,
            Latitude:location.latitude,
            Longitude:location.longitude,
        }));
        setCurrentPage(1);
        setMapOpen(false);
    }
    function resetFilterLocation() {
        setFilters(prev => ({
            ...prev,
            Latitude:"",
            Longitude:"",
        }));
        setCurrentPage(1);
    }
    const hasLocationFilter = filters.Latitude !== "" && filters.Longitude !== "";
    return (
        <>
            <NavBar user={user} onLogout={logout} />
            <div className="product-search-page">
                <aside className="product-search-sidebar">
                    <h3 className="product-search-sidebar-title">Filter & Sort</h3>
                    <div className="product-search-filter-group">
                        <label className="product-search-label">Specialty</label>
                        <select name="Specialty" value={filters.Specialty} onChange={handleFilter} className="product-search-select full">
                            <option value="">All Specialties</option>
                            <option value="New">New</option>
                            <option value="Refurbished">Refurbished</option>
                            <option value="Both">Both</option>
                        </select>
                    </div>
                    <div className="product-search-filter-group">
                        <label className="product-search-label">Sort by</label>
                        <select name="SortBy" value={filters.SortBy} onChange={handleFilter} className="product-search-select full">
                            <option value="default">Relevance</option>
                            <option value="rating">Rating</option>
                            <option value="trust">Trust Score</option>
                            <option value="name">Name</option>
                        </select>
                    </div>
                    {filters.SortBy !== "default" && (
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
                    )}
                    <div className="product-search-filter-group">
                        <label className="product-search-label">Location</label>
                        {hasLocationFilter ? (
                            <button className="product-search-location-btn product-search-location-btn--active" onClick={resetFilterLocation}>
                                📍 Clear
                            </button>
                        ) : (
                            <button className="product-search-location-btn" onClick={() => setMapOpen(true)}>
                                📍 Pick Location
                            </button>
                        )}
                    </div>
                </aside>

                <main className="product-search-main">
                    {loading ? (
                        <p className="product-search-empty">Loading...</p>
                    ) : (
                        <div className="product-search-grid">
                            {stores.length === 0
                                ? <p className="product-search-empty">No stores found.</p>
                                : stores.map(store => <StoreCard key={store.storeId} store={store} />)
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
                        <span className="product-search-page-num">
                            {currentPage} / {totalPages}
                        </span>
                        <button
                            className="product-search-page-btn"
                            disabled={currentPage >= totalPages || loading}
                            onClick={() => setCurrentPage(p => p + 1)}
                        >
                            Next →
                        </button>
                    </div>
                </main>
                {mapOpen && (
                    <LocationPicker
                        onSave={setFilterLocation}
                        onClose={() => setMapOpen(false)}
                    />
                )}
            </div>
        </>
    );
}