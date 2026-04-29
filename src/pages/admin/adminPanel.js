import React, { useState, useEffect, useCallback } from "react";
import { getPendingRequestById, getPendingRequest, requestAcceptance,assignAdminRole,removeAdminRole,getUsers,getUserProfile } from "./components/adminLogic";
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

function StatusBanner({ type, message }) {
if (!message) return null;
const icon = type === "error" ? "Error" : "Success";
return (
    <div className={`admin-panel__banner admin-panel__banner--${type}`}>
    <span>{icon}</span>
    <span>{message}</span>
    </div>
);
}

function Pagination({ page, totalPages, onPageChange, disabled }) {
return (
    <div className="admin-panel__pagination">
    <button
        className="admin-panel__pagination-btn"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1 || disabled}
    >
        Prev
    </button>
    <span className="admin-panel__pagination-info">
        Page {page} / {totalPages || 1}
    </span>
    <button
        className="admin-panel__pagination-btn"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages || disabled}
    >
        Next →
    </button>
    </div>
);
}

export default function AdminPanel() {
const [requests, setRequests] = useState([]);
const [loading, setLoading]= useState(false);
const [actionLoading, setActionLoading] = useState(null);
const [error, setError] = useState(null);
const [successMsg, setSuccessMsg]= useState(null);
const [page, setPage] = useState(1);
const [totalCount, setTotalCount]= useState(0);
const totalPages = Math.ceil(totalCount / PAGE_SIZE);
useEffect(() => {
    if (!successMsg) return;
    const timer = setTimeout(() => setSuccessMsg(null), 4000);
    return () => clearTimeout(timer);
}, [successMsg]);
const fetchRequests = useCallback(async (targetPage) => {
    setLoading(true);
    setError(null);
    try {
    const data = await getPendingRequest(targetPage, PAGE_SIZE);
    setRequests(data.requests ?? data.items ?? []);
    setTotalCount(data.totalCount ?? data.total ?? 0);
    } catch (err) {
    setError(err.message || "Failed to load pending requests.");
    } finally {
    setLoading(false);
    }
}, []);
useEffect(() => {
    fetchRequests(page);
}, [page, fetchRequests]);

const handleAccept = useCallback(async (requestId) => {
    if (!requestId) {
    setError("Cannot accept: request ID is missing.");
    return;
    }
    setActionLoading(requestId);
    setError(null);
    try {
    await requestAcceptance(requestId, true);
    setSuccessMsg(`Request #${requestId} accepted successfully.`);
    setRequests((prev) =>
        prev.filter((r) => (r.requestId ?? r.id) !== requestId)
    );
    setTotalCount((c) => c - 1);
    } catch (err) {
    setError(err.message || "Failed to accept the request.");
    } finally {
    setActionLoading(null);
    }
}, []);

const handleReject = useCallback(async (requestId) => {
    if (!requestId) {
    setError("Cannot reject: request ID is missing.");
    return;
    }
    setActionLoading(requestId);
    setError(null);
    try {
    await requestAcceptance(false, requestId);
    setSuccessMsg(`Request #${requestId} rejected.`);
    setRequests((prev) =>
        prev.filter((r) => (r.requestId ?? r.id) !== requestId)
    );
    setTotalCount((c) => c - 1);
    } catch (err) {
    setError(err.message || "Failed to reject the request.");
    } finally {
    setActionLoading(null);
    }
}, []);

// ── Render ─────────────────────────────────────────────────────────────────
return (
    <div className="admin-panel">

    <div className="admin-panel__header">
        <div>
        <p className="admin-panel__breadcrumb">Admin / Store Requests</p>
        <h1 className="admin-panel__title">Pending Requests</h1>
        <p className="admin-panel__subtitle">
            {totalCount} request{totalCount !== 1 ? "s" : ""} awaiting review
        </p>
        </div>

        <button
        className="admin-panel__refresh-btn"
        onClick={() => fetchRequests(page)}
        disabled={loading}
        >
        {loading ? "Loading…" : "↻ Refresh"}
        </button>
    </div>

    {/* Card */}
    <div className="admin-panel__card">
        <StatusBanner type="error"   message={error}      />
        <StatusBanner type="success" message={successMsg} />

        {/* Skeleton while first load */}
        {loading && requests.length === 0 ? (
        Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="admin-panel__skeleton-row" />
        ))
        ) : !loading && requests.length === 0 && !error ? (
        <div className="admin-panel__empty">
            No pending requests — you're all caught up!
        </div>
        ) : (
        <div className="admin-panel__table-wrap">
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
    </div>
);
}
