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
        SortBy:"rating",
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
            <div className="store-search-page">
                <aside className="store-search-sidebar">
                    <h3 className="store-search-sidebar-title">Filter & Sort</h3>

                    {/* Specialty */}
                    <div className="store-search-filter-group">
                        <label className="store-search-label">Specialty</label>
                        <select name="Specialty" value={filters.Specialty} onChange={handleFilter} className="store-search-select full">
                            <option value="">All Specialties</option>
                            <option value="New">New</option>
                            <option value="Refurbished">Refurbished</option>
                            <option value="Both">Both</option>
                        </select>
                    </div>

                    {/* Sort by */}
                    <div className="store-search-filter-group">
                        <label className="store-search-label">Sort by</label>
                        <select name="SortBy" value={filters.SortBy} onChange={handleFilter} className="store-search-select full">
                            <option value="rating">Rating</option>
                            <option value="name">Name</option>
                        </select>
                    </div>

                    {/* Order */}
                    <div className="store-search-filter-group">
                        <label className="store-search-label">Order</label>
                        <select
                            name="SortAscending"
                            value={filters.SortAscending}
                            onChange={(e) => setFilters(prev => ({ ...prev, SortAscending: e.target.value === "true" }))}
                            className="store-search-select full"
                        >
                            <option value="false">Descending</option>
                            <option value="true">Ascending</option>
                        </select>
                    </div>

                    {/* Location filter */}
                    <div className="store-search-filter-group">
                        <label className="store-search-label">Location</label>
                        {hasLocationFilter ? (
                            <button className="store-search-location-btn store-search-location-btn--active" onClick={resetFilterLocation}>
                                📍 Clear
                            </button>
                        ) : (
                            <button className="store-search-location-btn" onClick={() => setMapOpen(true)}>
                                📍 Pick Location
                            </button>
                        )}
                    </div>
                </aside>

                <main className="store-search-main">
                    {loading ? (
                        <p className="store-search-empty">Loading...</p>
                    ) : (
                        <div className="store-search-grid">
                            {stores.length === 0
                                ? <p className="store-search-empty">No stores found.</p>
                                : stores.map(store => <StoreCard key={store.storeId} store={store} />)
                            }
                        </div>
                    )}
                    <div className="store-search-pagination">
                        <button
                            className="store-search-page-btn"
                            disabled={currentPage === 1 || loading}
                            onClick={() => setCurrentPage(p => p - 1)}
                        >
                            ← Previous
                        </button>
                        <span className="store-search-page-num">
                            {currentPage} / {totalPages}
                        </span>
                        <button
                            className="store-search-page-btn"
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