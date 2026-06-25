import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../setup/app-context-manager/AuthContext";
import {
    getPendingRequest,
    requestAcceptance,
    assignAdminRole,
    removeAdminRole,
    getUsers,
    getUserProfile,
    AddCategories
} from "./components/adminLogic";
import RequestsTable from "./components/RequestsTable";
import UserTable from "./components/UsersTable";
import Alert from "../../common/alert/Alert";
import "./adminPanel.style.css";
import Profile from "./components/profile-modal/profile";
import NavBar from "../../common/Navbar/Navbar";
const PAGE_SIZE = 10;

const DEFAULT_SUMMARY_KEYS = [
    "storeName",
    "ownerName",
    "ownerNationalID",
    "trn",
    "specialty",
];

function Pagination({ page, totalPages, onPageChange, disabled }) {
    return (
        <div className="admin-panel-pagination">
            <button
                className="admin-panel-pagination-btn"
                onClick={() => onPageChange(page - 1)}
                disabled={page <= 1 || disabled}
            >
                Prev
            </button>
            <span className="admin-panel-pagination-info">
                Page {page} / {totalPages || 1}
            </span>
            <button
                className="admin-panel-pagination-btn"
                onClick={() => onPageChange(page + 1)}
                disabled={page >= totalPages || disabled}
            >
                Next →
            </button>
        </div>
    );
}

export default function AdminPanel() {
    const [mapOpen, setMapOpen] = useState(false);
    const { logout, user } = useAuth();
    const [alertData, setAlertData] = useState(null);
    const [alertData1, setAlertData1] = useState(null);
    const [profile, setProfile] = useState(null);
    const [requests, setRequests] = useState([]);
    const [users, setUsers] = useState([]);
    const [requestsLoading, setRequestsLoading] = useState(false);
    const [usersLoading, setUsersLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(null);
    const [page, setPage] = useState(1);
    const [usersFilter, setUsersFilter] = useState({ role: "", page: 1, searchTerm: "" });
    const [totalCount, setTotalCount] = useState(0);
    const [totalUsers, setTotalUsers] = useState(0);
    const totalPages = Math.ceil(totalCount / PAGE_SIZE);
    const totalUsersPages = Math.ceil(totalUsers / PAGE_SIZE);
    const [alertData2, setAlertData2] = useState(null);
    const [categoryName, setCategoryName] = useState("");
    const [parentName, setParentName] = useState("");
    const [newCategories, setNewCategories] = useState([]);
    const [categoriesLoading, setCategoriesLoading] = useState(false);
    const fetchRequests = useCallback(async (targetPage) => {
        setRequestsLoading(true);
        setAlertData(null);
        try {
            const raw = await getPendingRequest(targetPage, PAGE_SIZE);
            setRequests(raw.data ?? raw.items ?? raw);
            setTotalCount(raw.totalCount ?? raw.data?.length ?? 0);
        } catch (err) {
            setAlertData({
                message: err.message || "Failed to load pending requests.",
                statusCode: err.status || 500,
                id: Date.now(),
            });
        } finally {
            setRequestsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchRequests(page);
    }, [page, fetchRequests]);
    const fetchUsers = useCallback(async (filter) => {
        setUsersLoading(true);
        setAlertData1(null);
        try {
            const data = await getUsers(
                filter.role || null,
                filter.page,
                PAGE_SIZE,
                filter.searchTerm || null
            );
            setUsers(data.users ?? data.items ?? data);
            setTotalUsers(data.totalCount ?? data.length ?? 0);
        } catch (err) {
            setAlertData1({
                message: err.message || "Failed to load users.",
                statusCode: err.status || 500,
                id: Date.now(),
            });
        } finally {
            setUsersLoading(false);
        }
    }, []);
    useEffect(() => {
        fetchUsers(usersFilter);
    }, [usersFilter, fetchUsers]);
    const handleAccept = useCallback(async (requestId) => {
        if (!requestId) {
            setAlertData({ message: "Cannot accept: request ID is missing.", statusCode: 400, id: Date.now() });
            return;
        }
        setActionLoading(requestId);
        setAlertData(null);
        try {
            await requestAcceptance(requestId, true);
            setAlertData({ message: `Request #${requestId} accepted successfully.`, statusCode: 200, id: Date.now() });
            fetchRequests(page);
        } catch (err) {
            setAlertData({ message: err.message || "Failed to accept the request.", statusCode: err.status || 400, id: Date.now() });
        } finally {
            setActionLoading(null);
        }
    }, [page, fetchRequests]);

    const handleReject = useCallback(async (requestId) => {
        if (!requestId) {
            setAlertData({ message: "Cannot reject: request ID is missing.", statusCode: 400, id: Date.now() });
            return;
        }
        setActionLoading(requestId);
        setAlertData(null);
        try {
            await requestAcceptance(requestId, false);
            setAlertData({ message: `Request #${requestId} rejected.`, statusCode: 200, id: Date.now() });
            fetchRequests(page);
        } catch (err) {
            setAlertData({ message: err.message || "Failed to reject the request.", statusCode: err.status || 400, id: Date.now() });
        } finally {
            setActionLoading(null);
        }
    }, [page, fetchRequests]);
    const handleAssign = useCallback(async (userId) => {
        if (!userId) {
            setAlertData1({ message: "Cannot assign: user ID is missing.", statusCode: 400, id: Date.now() });
            return;
        }
        setActionLoading(userId);
        setAlertData1(null);
        try {
            await assignAdminRole(userId);
            setAlertData1({ message: `User #${userId} assigned admin role.`, statusCode: 200, id: Date.now() });
            fetchUsers(usersFilter);
        } catch (err) {
            setAlertData1({ message: err.message || "Failed to assign admin role.", statusCode: err.status || 400, id: Date.now() });
        } finally {
            setActionLoading(null);
        }
    }, [usersFilter, fetchUsers]);

    const handleRevoke = useCallback(async (userId) => {
        if (!userId) {
            setAlertData1({ message: "Cannot revoke: user ID is missing.", statusCode: 400, id: Date.now() });
            return;
        }
        setActionLoading(userId);
        setAlertData1(null);
        try {
            await removeAdminRole(userId);
            setAlertData1({ message: `User #${userId} had admin role revoked.`, statusCode: 200, id: Date.now() });
            fetchUsers(usersFilter);
        } catch (err) {
            setAlertData1({ message: err.message || "Failed to revoke admin role.", statusCode: err.status || 400, id: Date.now() });
        } finally {
            setActionLoading(null);
        }
    }, [usersFilter, fetchUsers]);
    const handleViewProfile = useCallback(async (userId) => {
        try {
            const data = await getUserProfile(userId);
            setProfile(data);
            setMapOpen(true);
        } catch (err) {
            setAlertData1({
                message: err.message || "Failed to load user profile.",
                statusCode: err.status || 400,
                id: Date.now(),
            });
        }
    }, []);
    const handleAddCategory = () => {
        if (!categoryName.trim()) {
            setAlertData2({ message: "Category name is required.", statusCode: 400, id: Date.now() });
            return;
        }
        setNewCategories(prev => [
            ...prev,
            { name: categoryName.trim(), parentName: parentName.trim() || null }
        ]);
        setCategoryName("");
        setParentName("");
        setAlertData2(null);
    };
    const handleRemoveCategory = (index) => {
        setNewCategories(prev => prev.filter((_, i) => i !== index));
    };
    const handleSubmitCategories = async () => {
        if (newCategories.length === 0) {
            setAlertData2({ message: "Add at least one category before submitting.", statusCode: 400, id: Date.now() });
            return;
        }
        setCategoriesLoading(true);
        setAlertData2(null);
        try {
            await AddCategories(newCategories);
            setAlertData2({ message: "Categories added successfully.", statusCode: 200, id: Date.now() });
            setNewCategories([]);
        } catch (err) {
            setAlertData2({ message: err.message || "Failed to add categories.", statusCode: err.status || 400, id: Date.now() });
        } finally {
            setCategoriesLoading(false);
        }
    };
    return (
        <>
            <NavBar user={user} onLogout={logout} />
            <div className="admin-panel">
                <div className="admin-panel-header">
                    <div>
                        <h1 className="admin-panel-title">Pending Store Application Requests</h1>
                        <p className="admin-panel-subtitle">
                            {totalCount} request{totalCount !== 1 ? "s" : ""} awaiting review
                        </p>
                    </div>
                    <button
                        className="admin-panel-refresh-btn"
                        onClick={() => fetchRequests(page)}
                        disabled={requestsLoading}
                    >
                        {requestsLoading ? "Loading…" : "↻ Refresh"}
                    </button>
                </div>

                <div className="admin-panel-card">
                    {alertData && (
                        <Alert key={alertData.id} message={alertData.message} statusCode={alertData.statusCode} />
                    )}
                    {requestsLoading && requests.length === 0 ? (
                        Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="admin-panel-skeleton-row" />
                        ))
                    ) : !requestsLoading && requests.length === 0 && !alertData ? (
                        <div className="admin-panel-empty">
                            No pending requests — you're all caught up!
                        </div>
                    ) : (
                        <div className="admin-panel-table-wrap">
                            <RequestsTable
                                data={requests}
                                summaryKeys={DEFAULT_SUMMARY_KEYS}
                                onAccept={handleAccept}
                                onReject={handleReject}
                            />
                        </div>
                    )}
                    {totalPages > 1 && (
                        <Pagination
                            page={page}
                            totalPages={totalPages}
                            onPageChange={setPage}
                            disabled={requestsLoading}
                        />
                    )}
                </div>
                <div className="admin-panel-header">
                    <div>
                        <h1 className="admin-panel-title">Users</h1>
                        <p className="admin-panel-subtitle">
                            {totalUsers} user{totalUsers !== 1 ? "s" : ""}
                        </p>
                    </div>
                    <button
                        className="admin-panel-refresh-btn"
                        onClick={() => fetchUsers(usersFilter)}
                        disabled={usersLoading}
                    >
                        {usersLoading ? "Loading…" : "↻ Refresh"}
                    </button>
                </div>

                <div className="admin-panel-card">
                    {alertData1 && (
                        <Alert key={alertData1.id} message={alertData1.message} statusCode={alertData1.statusCode} />
                    )}
                    {usersLoading && users.length === 0 ? (
                        Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="admin-panel-skeleton-row" />
                        ))
                    ) : !usersLoading && users.length === 0 && !alertData1 ? (
                        <div className="admin-panel-empty">
                            No users found.
                        </div>
                    ) : (
                        <div className="admin-panel-table-wrap">
                            <UserTable
                                users={users}
                                onAssign={handleAssign}
                                onRevoke={handleRevoke}
                                onViewProfile={handleViewProfile}
                                currentUserRole={user?.role}
                            />
                        </div>
                    )}
                    {totalUsersPages > 1 && (
                        <Pagination
                            page={usersFilter.page}
                            totalPages={totalUsersPages}
                            onPageChange={(p) => setUsersFilter(f => ({ ...f, page: p }))}
                            disabled={usersLoading}
                        />
                    )}
                </div>
                <div>
                    <h1 className="admin-panel-title">Add Categories</h1>
                    <p className="admin-panel-subtitle">Create multiple categories or sub-categories at once</p>
                </div>
                <div className="admin-panel-card">
                    {alertData2 && <Alert key={alertData2.id} message={alertData2.message} statusCode={alertData2.statusCode} />}

                    <div className="category-instructions" style={{ marginBottom: "20px", padding: "14px", background: "#f8fafc", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                        <h4 style={{ margin: "0 0 6px 0", color: "#334155" }}>💡 How to configure:</h4>
                        <ul style={{ margin: 0, paddingLeft: "20px", fontSize: "0.85rem", color: "#475569", lineHeight: "1.4rem" }}>
                            <li><strong>Root Category:</strong> Enter the category name (e.g. <code>Electronics</code>) and leave "Parent Category" empty.</li>
                            <li><strong>Sub-Category:</strong> Enter the sub-category name (e.g. <code>Smartphones</code>) and specify the exact parent name (e.g. <code>Electronics</code>) in the "Parent Category" field.</li>
                        </ul>
                    </div>

                    <div className="category-list">
                        <div className="category-field">
                            <label className="category-label">Category Name <span style={{ color: "red" }}>*</span></label>
                            <input
                                type="text"
                                value={categoryName}
                                onChange={(e) => setCategoryName(e.target.value)}
                                placeholder="e.g. Smartphones"
                            />
                        </div>
                        <div className="category-field">
                            <label className="category-label">Parent Category Name (optional)</label>
                            <input
                                type="text"
                                value={parentName}
                                onChange={(e) => setParentName(e.target.value)}
                                placeholder="e.g. Electronics"
                            />
                        </div>
                        <button
                            type="button"
                            className="categories-btn category-add-btn"
                            onClick={handleAddCategory}
                        >
                            + Add to List
                        </button>
                    </div>

                    {newCategories.length > 0 && (
                        <div style={{ marginTop: "24px" }}>
                            <h4 style={{ marginBottom: "12px", color: "#334155" }}>Pending Categories Queue ({newCategories.length})</h4>
                            <div className="category-queue">
                                {newCategories.map((c, index) => (
                                    <div key={index} className="category-row">
                                        <div className="category-row-info">
                                            <strong>{c.name}</strong>
                                            {c.parentName && <span className="category-row-parent">under {c.parentName}</span>}
                                        </div>
                                        <button className="reject-btn" style={{ padding: "6px 12px", fontSize: "0.8rem" }} type="button" onClick={() => handleRemoveCategory(index)}>
                                            Remove
                                        </button>
                                    </div>
                                ))}
                            </div>
                            <button
                                type="button"
                                className="categories-btn"
                                style={{ marginTop: "16px", width: "100%", padding: "12px" }}
                                onClick={handleSubmitCategories}
                                disabled={categoriesLoading}
                            >
                                {categoriesLoading ? "Submitting…" : `Submit Categories to Database`}
                            </button>
                        </div>
                    )}
                </div>
            </div>
            {mapOpen && profile && (
                <Profile
                    Params={profile}
                    onClose={() => { setMapOpen(false); setProfile(null); }}
                />
            )}
        </>
    );
}