import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import Navbar from "../../common/Navbar/Navbar.js";
import { SearchListings, CreateListing } from "./API/marketplaceService.js";
import "./marketplace.style.css";

export default function Marketplace() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState("newest");
    const [currentPage, setCurrentPage] = useState(1);
    const [listings, setListings] = useState([]);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [createForm, setCreateForm] = useState({
        productName: "",
        description: "",
        productCondition: "",
        primaryImage: null,
        images: [],
    });
    const [actionError, setActionError] = useState(null);
    const [actionSuccess, setActionSuccess] = useState(null);

    useEffect(() => {
        let isMounted = true;
        let controller = new AbortController();
        async function fetchListings() {
            setLoading(true);
            try {
                const data = await SearchListings({ searchTerm: searchQuery, page: currentPage, pageSize: 9, sortBy });
                if (isMounted && !controller.signal.aborted) {
                    // Handle possible data wrappers ($values, data.items, etc.)
                    let listingsArray = Array.isArray(data) ? data : (data?.items || data?.$values || data?.listings || []);
                    // Remove duplicates by ID
                    const uniqueListings = listingsArray.filter((listing, index, self) =>
                        index === self.findIndex((l) => l.id === listing.id)
                    );
                    setListings(uniqueListings);
                    setTotalPages(data.totalPages || 0);
                }
            } catch (err) {
                if (isMounted && !controller.signal.aborted) {
                    console.error("Failed to load listings:", err);
                }
            } finally {
                if (isMounted && !controller.signal.aborted) setLoading(false);
            }
        }
        fetchListings();
        return () => {
            isMounted = false;
            controller.abort();
        };
    }, [searchQuery, currentPage, sortBy]);

    function handleSearch(e) {
        e.preventDefault();
        setSearchQuery(searchTerm);
        setCurrentPage(1);
    }

    function handleCreateSubmit(e) {
        e.preventDefault();
        setActionError(null);
        setActionSuccess(null);
        // Validate max images
        if (createForm.images && createForm.images.length > 20) {
            setActionError("You can only upload a maximum of 20 additional images");
            return;
        }
        async function submit() {
            try {
                await CreateListing({
                    productName: createForm.productName,
                    description: createForm.description,
                    productCondition: createForm.productCondition,
                    primaryImage: createForm.primaryImage,
                    images: createForm.images,
                });
                setShowCreateModal(false);
                setCreateForm({
                    productName: "",
                    description: "",
                    productCondition: "",
                    primaryImage: null,
                    images: [],
                });
                setActionSuccess("Listing created successfully!");
                // Refresh listings
                const data = await SearchListings({ searchTerm, page: 1, pageSize: 9, sortBy });
                setListings(data.items || []);
                setCurrentPage(1);
            } catch (err) {
                console.error("Failed to create listing:", err);
                setActionError(err.message || "Failed to create listing");
            }
        }
        submit();
    }

    return (
        <>
            <Navbar user={user} onLogout={logout} />
            <div className="marketplace-page">
                {/* Header */}
                <div className="marketplace-header">
                    <h1 className="marketplace-title">Refurbishment Marketplace</h1>
                    <p className="marketplace-subtitle">Browse and list refurbished electronics</p>
                </div>

                {/* Error/Success Messages */}
                {actionError && (
                    <div className="form-validation-error" style={{ marginBottom: "16px" }}>
                        {actionError}
                    </div>
                )}
                {actionSuccess && (
                    <div className="form-validation-success" style={{ marginBottom: "16px" }}>
                        {actionSuccess}
                    </div>
                )}

                {/* Search and Filters */}
                <div className="marketplace-controls">
                    <form onSubmit={handleSearch} className="marketplace-search-form">
                        <input
                            type="text"
                            placeholder="Search listings..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="marketplace-search-input"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleSearch(e);
                                }
                            }}
                        />
                        <button type="submit" className="marketplace-search-btn">Search</button>
                    </form>

                    <div className="marketplace-filters">
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="marketplace-select"
                        >
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                        </select>

                        {user && (
                            <>
                                <button
                                    onClick={() => navigate("/refurbishment-market/dashboard")}
                                    className="marketplace-dashboard-btn"
                                >
                                    My Dashboard
                                </button>
                                <button
                                    onClick={() => setShowCreateModal(true)}
                                    className="marketplace-create-btn"
                                >
                                    + Create Listing
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Listings Grid */}
                <div className="marketplace-main">
                    {loading ? (
                        <p className="marketplace-loading">Loading...</p>
                    ) : (
                        <div className="marketplace-grid">
                            {listings.length === 0 ? (
                                <p className="marketplace-empty">No listings found.</p>
                            ) : (
                                listings.map((listing) => (
                                    <div
                                        key={listing.id}
                                        className="marketplace-card"
                                        onClick={() => navigate(`/refurbishment-market/${listing.id}`)}
                                    >
                                        <img
                                            src={listing.primaryImageUrl}
                                            alt={listing.productName}
                                            className="marketplace-card-image"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = "https://placehold.co/300x300/e2e8f0/718096?text=No+Image";
                                            }}
                                        />
                                        <div className="marketplace-card-content">
                                            <h3 className="marketplace-card-title" title={listing.productName}>{listing.productName}</h3>
                                            <p className="marketplace-card-description" title={listing.description}>{listing.description}</p>
                                            <div className="marketplace-card-meta">
                                                <span className="marketplace-card-condition" title={listing.productCondition}>{listing.productCondition}</span>
                                                <span className={`marketplace-card-state ${listing.listingState}`}>{listing.listingState}</span>
                                            </div>
                                            <div className="marketplace-card-footer">
                                                <span className="marketplace-card-seller">{listing.sellerUserName}</span>
                                                <span className="marketplace-card-bids">{listing.bidCount} bids</span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>

                {/* Pagination */}
                <div className="marketplace-pagination">
                    <button
                        className="marketplace-page-btn"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage((p) => p - 1)}
                    >
                        ← Previous
                    </button>
                    <span className="marketplace-page-num">{currentPage}</span>
                    <button
                        className="marketplace-page-btn"
                        disabled={currentPage >= totalPages}
                        onClick={() => setCurrentPage((p) => p + 1)}
                    >
                        Next →
                    </button>
                </div>

                {/* Create Listing Modal */}
                {showCreateModal && (
                    <div className="marketplace-modal-overlay" onClick={() => setShowCreateModal(false)}>
                        <div className="marketplace-modal" onClick={(e) => e.stopPropagation()}>
                            <div className="marketplace-modal-header">
                                <h2>Create New Listing</h2>
                                <button onClick={() => setShowCreateModal(false)} className="marketplace-modal-close">×</button>
                            </div>
                            <form onSubmit={handleCreateSubmit} className="marketplace-modal-form">
                                <div className="marketplace-form-group">
                                    <label>Product Name *</label>
                                    <input
                                        type="text"
                                        required
                                        minLength={3}
                                        maxLength={400}
                                        value={createForm.productName}
                                        onChange={(e) => setCreateForm({ ...createForm, productName: e.target.value })}
                                        className="marketplace-form-input"
                                    />
                                </div>
                                <div className="marketplace-form-group">
                                    <label>Description *</label>
                                    <textarea
                                        required
                                        minLength={10}
                                        maxLength={1000}
                                        value={createForm.description}
                                        onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                                        className="marketplace-form-textarea"
                                        rows={4}
                                    />
                                </div>
                                <div className="marketplace-form-group">
                                    <label>Condition *</label>
                                    <input
                                        type="text"
                                        required
                                        minLength={3}
                                        maxLength={200}
                                        value={createForm.productCondition}
                                        onChange={(e) => setCreateForm({ ...createForm, productCondition: e.target.value })}
                                        className="marketplace-form-input"
                                        placeholder="e.g., Like New, Good, Fair"
                                    />
                                </div>
                                <div className="marketplace-form-group">
                                    <label>Primary Image *</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        required
                                        onChange={(e) => setCreateForm({ ...createForm, primaryImage: e.target.files[0] })}
                                        className="marketplace-form-input"
                                    />
                                </div>
                                <div className="marketplace-form-group">
                                    <label>Additional Images (optional, max 20)</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        onChange={(e) => {
                                            const selectedFiles = Array.from(e.target.files);
                                            if (selectedFiles.length > 20) {
                                                setActionError("You can only upload a maximum of 20 additional images");
                                            } else {
                                                setCreateForm({ ...createForm, images: selectedFiles });
                                                setActionError(null);
                                            }
                                        }}
                                        className="marketplace-form-input"
                                    />
                                    {createForm.images && createForm.images.length > 0 && (
                                        <div style={{ marginTop: '8px', fontSize: '0.9rem', color: '#718096' }}>
                                            Selected {createForm.images.length} image{createForm.images.length > 1 ? 's' : ''}
                                        </div>
                                    )}
                                </div>
                                <div className="marketplace-modal-actions">
                                    <button type="button" onClick={() => setShowCreateModal(false)} className="marketplace-btn-secondary">
                                        Cancel
                                    </button>
                                    <button type="submit" className="marketplace-btn-primary">
                                        Create Listing
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
