import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../setup/app-context-manager/AuthContext";
import { getPendingRequestById, getPendingRequest, requestAcceptance, assignAdminRole, removeAdminRole, getUsers, getUserProfile } from "./components/adminLogic";
import RequestsTable from "./components/RequestsTable";
import "./adminPanel.style.css";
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
    const { logout } = useAuth();
    const [alertData, setAlertData] = useState(null);
    const [alertData1, setAlertData1] = useState(null);
    const [requests, setRequests] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(null);
    const [page, setPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const totalPages = Math.ceil(totalCount / PAGE_SIZE);

    const fetchRequests = useCallback(async (targetPage) => {
        setLoading(true);
        setAlertData(null);
        try {
            const data = await getPendingRequest(targetPage, PAGE_SIZE);
            setRequests(data);
            setTotalCount(data.length ?? 0);
        } catch (err) {
            setAlertData({
                message: err.message || "Failed to load pending requests.",
                statusCode: err.status || 500,
                id: Date.now()
            });
        } finally {
            setLoading(false);
        }
    }, []);
    //working on this
    const fetchUsers = useCallback(async (targetPage) => {
        setLoading(true);
        setAlertData(null);
        try {
            const data = await getPendingRequest(targetPage, PAGE_SIZE);
            setRequests(data);
            setTotalCount(data.length ?? 0);
        } catch (err) {
            setAlertData({
                message: err.message || "Failed to load pending requests.",
                statusCode: err.status || 500,
                id: Date.now()
            });
        } finally {
            setLoading(false);
        }
    }, []);
    useEffect(() => {
        fetchRequests(page);
    }, [page, fetchRequests]);

    const handleAccept = useCallback(async (requestId) => {
        if (!requestId) {
            setAlertData({
                message: "Cannot accept: request ID is missing.",
                statusCode: 400,
                id: Date.now()
            });
            return;
        }
        setActionLoading(requestId);
        setAlertData(null);
        try {
            await requestAcceptance(requestId, true);
            setAlertData({
                message: `Request #${requestId} accepted successfully.`,
                statusCode: 200,
                id: Date.now()
            });
            fetchRequests(page);
        } catch (err) {
            setAlertData({
                message: err.message || "Failed to accept the request.",
                statusCode: err.status || 400,
                id: Date.now()
            });
        } finally {
            setActionLoading(null);
        }
    }, []);

    const handleReject = useCallback(async (requestId) => {
        if (!requestId) {
            setAlertData({
                message: err.message || "Cannot reject: request ID is missing.",
                statusCode: err.status || 400,
                id: Date.now()
            });
            return;
        }
        setActionLoading(requestId);
        setAlertData(null);
        try {
            await requestAcceptance(false, requestId);
            setAlertData({
                message: `Request #${requestId} rejected.`,
                statusCode: err.status || 200,
                id: Date.now()
            });
            fetchRequests(page);
        } catch (err) {
            setAlertData({
                message: err.message || "Failed to reject the request.",
                statusCode: err.status || 400,
                id: Date.now()
            });
        } finally {
            setActionLoading(null);
        }
    }, []);


    return (
        <div className="admin-panel">

            <div className="admin-panel-header">
                <div>
                    <p className="admin-panel-breadcrumb">Admin / Store Requests</p>
                    <h1 className="admin-panel-title">Pending Requests</h1>
                    <p className="admin-panel-subtitle">
                        {totalCount} request{totalCount !== 1 ? "s" : ""} awaiting review
                    </p>
                </div>

                <button
                    className="admin-panel-refresh-btn"
                    onClick={() => fetchRequests(page)}
                    disabled={loading}
                >
                    {loading ? "Loading…" : "↻ Refresh"}
                </button>
            </div>

            <div className="admin-panel-card">
                <StatusBanner type="error" message={error} />
                <StatusBanner type="success" message={successMsg} />
                {loading && requests.length === 0 ? (
                    Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="admin-panel-skeleton-row" />
                    ))
                ) : !loading && requests.length === 0 && !error ? (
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
                        disabled={loading}
                    />
                )}
            </div>
            <div>
                <h1 class="admin-panel-title">
                    Users
                </h1>

                <p class="admin-panel-subtitle">
                    25 users
                </p>
            </div>
            <div class="admin-panel-card">
                <div class="banner">
                    {/* <!-- alert --> */}
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>UserId</th>
                            <th>Username</th>
                            <th>Email</th>
                            <th>PhoneNumber</th>
                            <th>Roles</th>
                            <th>AccountCreationDate</th>
                            <th>Assign/Revoke Admin Role</th>
                            <th>Profile</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>the id</td>
                            <td>Electro</td>
                            <td>electro@gmail.com</td>
                            <td>28505122101234</td>
                            <td>Customer, Admin</td>
                            <td>5/3/2026</td>
                            <td>
                                <button class="reject-btn">
                                    Revoke
                                </button>
                            </td>
                            <td>
                                <button>
                                    profile
                                </button>
                            </td>
                        </tr>
                    </tbody>
                </table>
                <div class="pagination">
                    <button>
                        Prev
                    </button>
                    <span>
                        Page 1 / 5
                    </span>

                    <button>
                        Next →
                    </button>

                </div>

            </div>

        </div>
    );
}
