
import "./Pagination.css";
export default function Pagination({ page, totalPages, onPageChange, disabled }) {
    return (
        <div className="pagination">
            <button
                className="pagination-btn"
                onClick={() => onPageChange(page - 1)}
                disabled={page <= 1 || disabled}
            >
                Prev
            </button>
            <span className="pagination-info">
                Page {page} / {totalPages || 1}
            </span>
            <button
                className="pagination-btn"
                onClick={() => onPageChange(page + 1)}
                disabled={page >= totalPages || disabled}
            >
                Next →
            </button>
        </div>
    );
}