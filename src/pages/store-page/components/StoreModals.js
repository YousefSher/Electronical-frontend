import { useState, useRef, useEffect } from "react";
import { getMyProducts, downloadImportTemplate, importProducts, getAllStoreProducts } from "../API/storePageService.js";
import { discussionService } from "../../../services/discussionService.js";
function Backdrop({ children }) {
    return <div className="sp-modal-backdrop">{children}</div>;
}
export function BrandingModal({ currentLogo, currentBanner, onSave, onClose }) {
    const [logoFile, setLogoFile] = useState(null);
    const [bannerFile, setBannerFile] = useState(null);
    const [logoPreview, setLogoPreview] = useState(currentLogo || null);
    const [bannerPreview, setBannerPreview] = useState(currentBanner || null);
    const [saving, setSaving] = useState(false);
    const logoRef = useRef();
    const bannerRef = useRef();

    function pickFile(file, setFile, setPreview) {
        if (!file) return;
        setFile(file);
        setPreview(URL.createObjectURL(file));
    }

    async function handleSave() {
        if (!logoFile && !bannerFile) { onClose(); return; }
        setSaving(true);
        try { await onSave(logoFile, bannerFile); onClose(); }
        catch (e) { alert(e.message); }
        finally { setSaving(false); }
    }

    return (
        <Backdrop>
            <div className="sp-modal">
                <p className="sp-modal-title">Edit Store Branding</p>

                <label className="sp-modal-label">Logo</label>
                <div className="sp-upload-zone" onClick={() => logoRef.current.click()}>
                    {logoPreview
                        ? <img src={logoPreview} alt="logo preview" />
                        : <div className="sp-upload-placeholder"><span>🖼</span>Click to upload logo</div>}
                    <input ref={logoRef} type="file" accept="image/jpeg,image/png,image/webp"
                        style={{ display: "none" }}
                        onChange={e => pickFile(e.target.files[0], setLogoFile, setLogoPreview)} />
                </div>

                <label className="sp-modal-label">Banner</label>
                <div className="sp-upload-zone" onClick={() => bannerRef.current.click()}>
                    {bannerPreview
                        ? <img src={bannerPreview} alt="banner preview" style={{ height: 110, objectFit: "cover" }} />
                        : <div className="sp-upload-placeholder"><span>🏙</span>Click to upload banner</div>}
                    <input ref={bannerRef} type="file" accept="image/jpeg,image/png,image/webp"
                        style={{ display: "none" }}
                        onChange={e => pickFile(e.target.files[0], setBannerFile, setBannerPreview)} />
                </div>

                <div className="sp-modal-actions">
                    <button className="sp-modal-btn" onClick={onClose}>Cancel</button>
                    <button className="sp-modal-btn primary" onClick={handleSave} disabled={saving}>
                        {saving ? "Saving…" : "Save"}
                    </button>
                </div>
            </div>
        </Backdrop>
    );
}
export function SectionModal({ existing, maxOrder, onSave, onClose }) {
    const [name, setName] = useState(existing?.sectionName || "");
    const [order, setOrder] = useState(existing?.displayOrder ?? (maxOrder + 1));
    const [saving, setSaving] = useState(false);

    async function handleSave() {
        if (!name.trim()) { alert("Section name is required"); return; }
        setSaving(true);
        try { await onSave(name.trim(), Number(order)); onClose(); }
        catch (e) { alert(e.message); }
        finally { setSaving(false); }
    }

    return (
        <Backdrop>
            <div className="sp-modal">
                <p className="sp-modal-title">{existing ? "Edit Section" : "New Section"}</p>
                <label className="sp-modal-label">Section Name</label>
                <input className="sp-modal-input" value={name} onChange={e => setName(e.target.value)}
                    placeholder="e.g. GPUs, Laptops…" maxLength={100} />
                <label className="sp-modal-label">Display Order</label>
                <input className="sp-modal-input" type="number" min={0} value={order}
                    onChange={e => setOrder(e.target.value)} />
                <div className="sp-modal-actions">
                    <button className="sp-modal-btn" onClick={onClose}>Cancel</button>
                    <button className="sp-modal-btn primary" onClick={handleSave} disabled={saving}>
                        {saving ? "Saving…" : "Save"}
                    </button>
                </div>
            </div>
        </Backdrop>
    );
}
export function RefundPolicyModal({ policy, isOwner, onSave, onDelete, onClose }) {
    const [text, setText] = useState(policy || "");
    const [saving, setSaving] = useState(false);

    async function handleSave() {
        if (!text.trim()) { alert("Refund policy cannot be empty"); return; }
        setSaving(true);
        try { await onSave(text.trim()); onClose(); }
        catch (e) { alert(e.message); }
        finally { setSaving(false); }
    }

    async function handleDelete() {
        if (!window.confirm("Remove refund policy?")) return;
        setSaving(true);
        try { await onDelete(); onClose(); }
        catch (e) { alert(e.message); }
        finally { setSaving(false); }
    }

    return (
        <Backdrop>
            <div className="sp-modal">
                <p className="sp-modal-title">Refund Policy</p>
                {isOwner ? (
                    <>
                        <textarea className="sp-modal-textarea" value={text}
                            onChange={e => setText(e.target.value)}
                            placeholder="Describe your refund policy…" />
                        <div className="sp-modal-actions">
                            {policy && <button className="sp-modal-btn danger" onClick={handleDelete} disabled={saving}>Delete</button>}
                            <button className="sp-modal-btn" onClick={onClose}>Cancel</button>
                            <button className="sp-modal-btn primary" onClick={handleSave} disabled={saving}>
                                {saving ? "Saving…" : "Save"}
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        <p style={{ fontSize: "0.9rem", color: "#475569", lineHeight: 1.6 }}>
                            {policy || "This store has no refund policy."}
                        </p>
                        <div className="sp-modal-actions">
                            <button className="sp-modal-btn" onClick={onClose}>Close</button>
                        </div>
                    </>
                )}
            </div>
        </Backdrop>
    );
}
export function ImportProductsModal({ onImported, onClose }) {
    const [file, setFile] = useState(null);
    const [downloading, setDownloading] = useState(false);
    const [importing, setImporting] = useState(false);
    const [error, setError] = useState(null);
    const [result, setResult] = useState(null);
    const fileRef = useRef();

    async function handleDownloadTemplate() {
        setDownloading(true);
        setError(null);
        try { await downloadImportTemplate(); }
        catch (e) { setError(e.message); }
        finally { setDownloading(false); }
    }

    function handlePickFile(f) {
        if (!f) return;
        setResult(null);
        setError(null);
        setFile(f);
    }

    async function handleImport() {
        if (!file) { setError("Choose a .xlsx file first"); return; }
        setImporting(true);
        setError(null);
        try {
            const data = await importProducts(file);
            setResult(data);
            onImported?.(data);
        } catch (e) {
            setError(e.message);
        } finally {
            setImporting(false);
        }
    }
    const totalRows = result?.totalRows ?? result?.TotalRows ?? 0;
    const imported = result?.imported ?? result?.Imported ?? 0;
    const skipped = result?.skipped ?? result?.Skipped ?? 0;
    const rowErrors = result?.errors ?? result?.Errors ?? [];

    return (
        <Backdrop>
            <div className="sp-modal sp-modal-lg">
                <p className="sp-modal-title">Bulk Import Products</p>
                <p style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: "12px" }}>
                    Download the template, fill it in, then upload it here. Only .xlsx files are supported right now.
                </p>

                <button className="sp-modal-btn" onClick={handleDownloadTemplate} disabled={downloading} style={{ marginBottom: "16px" }}>
                    {downloading ? "Downloading…" : "⬇ Download Template"}
                </button>

                <label className="sp-modal-label">Filled-in Template (.xlsx)</label>
                <div className="sp-upload-zone" onClick={() => fileRef.current.click()}>
                    {file
                        ? <div className="sp-upload-placeholder"><span>📄</span>{file.name}</div>
                        : <div className="sp-upload-placeholder"><span>📤</span>Click to choose a file</div>}
                    <input ref={fileRef} type="file" accept=".xlsx"
                        style={{ display: "none" }}
                        onChange={e => handlePickFile(e.target.files[0])} />
                </div>

                {error && <div className="sp-error" style={{ marginTop: "12px" }}>{error}</div>}

                {result && (
                    <div className="sp-import-result">
                        <p style={{ color: imported > 0 ? "#16a34a" : "#475569", fontWeight: 600 }}>
                            Imported {imported} of {totalRows} row(s).
                            {skipped > 0 ? ` ${skipped} skipped.` : ""}
                        </p>
                        {rowErrors.length > 0 && (
                            <>
                                <p style={{ color: "#dc2626", fontWeight: 600, marginTop: "8px" }}>
                                    {rowErrors.length} row(s) had errors:
                                </p>
                                <ul style={{ fontSize: "0.82rem", color: "#dc2626", maxHeight: "160px", overflowY: "auto" }}>
                                    {rowErrors.map((r, i) => {
                                        const rowNumber = r.rowNumber ?? r.RowNumber;
                                        const msgs = r.errors ?? r.Errors ?? [];
                                        return (
                                            <li key={i}>
                                                Row {rowNumber}: {msgs.join("; ")}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </>
                        )}
                    </div>
                )}

                <div className="sp-modal-actions">
                    <button className="sp-modal-btn" onClick={onClose}>Close</button>
                    <button className="sp-modal-btn primary" onClick={handleImport} disabled={importing || !file}>
                        {importing ? "Importing…" : "Import"}
                    </button>
                </div>
            </div>
        </Backdrop>
    );
}
export function AddProductModal({ storeId, sectionId, onAdd, onClose }) {
    const [products, setProducts] = useState([]);
    const [selected, setSelected] = useState(null);
    const [page, setPage] = useState(1);
    const [hasNext, setHasNext] = useState(false);
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(false);
    const [search, setSearch] = useState("");
    const [searchInput, setSearchInput] = useState("");
    useEffect(() => { fetchPage(1, ""); }, [storeId]);
    async function fetchPage(p, s) {
        setLoading(true);
        try {
            const data = await getAllStoreProducts(storeId, p, 10, s);
            const items = data?.products ?? [];
            setProducts(items);
            setHasNext(data?.hasNextPage ?? false);
            setPage(p);
            setSelected(null);
        } catch (e) { alert(e.message); }
        finally { setLoading(false); }
    }
    function handleSearchSubmit(e) {
        e.preventDefault();
        setSearch(searchInput);
        fetchPage(1, searchInput);
    }
    async function handleAdd() {
        if (!selected) { alert("Pick a product first"); return; }
        setAdding(true);
        try { await onAdd(sectionId, selected.id); onClose(); }
        catch (e) { alert(e.message); }
        finally { setAdding(false); }
    }

    return (
        <Backdrop>
            <div className="sp-modal sp-modal-lg">
                <p className="sp-modal-title">Add Product to Section</p>
                <form className="sp-section-search" onSubmit={handleSearchSubmit} style={{ marginBottom: "16px" }}>
                    <span style={{ color: "#94a3b8" }}>🔍</span>
                    <input
                        value={searchInput}
                        onChange={e => setSearchInput(e.target.value)}
                        placeholder="Search products…"
                    />
                    <button type="submit" style={{ display: "none" }}></button>
                </form>
                {loading ? <p style={{ textAlign: "center", color: "#64748b" }}>Loading…</p> : (
                    <>
                        <div className="sp-picker-grid">
                            {products.length === 0 && <p style={{ color: "#94a3b8" }}>No products found.</p>}
                            {products.map(p => (
                                <div key={p.id}
                                    className={`sp-picker-card${selected?.id === p.id ? " selected" : ""}`}
                                    onClick={() => setSelected(p)}>
                                    <img src={p.productImage || ""} alt={p.productName}
                                        onError={e => { e.target.style.display = "none"; }} />
                                    <div className="sp-picker-info">
                                        <div className="sp-picker-name">{p.productName}</div>
                                        <div className="sp-picker-price">EGP {p.price}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="sp-picker-pagination">
                            <button className="sp-page-btn" disabled={page === 1} onClick={() => fetchPage(page - 1, search)}>← Prev</button>
                            <span className="sp-page-num">{page}</span>
                            <button className="sp-page-btn" disabled={!hasNext} onClick={() => fetchPage(page + 1, search)}>Next →</button>
                        </div>
                    </>
                )}
                <div className="sp-modal-actions">
                    <button className="sp-modal-btn" onClick={onClose}>Cancel</button>
                    <button className="sp-modal-btn primary" onClick={handleAdd} disabled={adding || !selected}>
                        {adding ? "Adding…" : "Add"}
                    </button>
                </div>
            </div>
        </Backdrop>
    );
}

export function ManageForumModal({ onClose }) {
    const [loading, setLoading] = useState(true);
    const [hasForum, setHasForum] = useState(false);
    const [subscriberCount, setSubscriberCount] = useState(0);
    const [forumName, setForumName] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        checkForum();
    }, []);

    async function checkForum() {
        setLoading(true);
        try {
            const data = await discussionService.getMyForumSubscribers();
            setHasForum(true);
            setSubscriberCount(data || 0);
        } catch (e) {
            setHasForum(false);
        }
        setLoading(false);
    }

    async function handleCreate() {
        if (!forumName.trim()) return alert("Name required");
        setSaving(true);
        try {
            await discussionService.createForum({ name: forumName });
            checkForum();
            alert("Forum created!");
        } catch (e) {
            alert("Failed to create forum.");
        }
        setSaving(false);
    }

    async function handleRename() {
        if (!forumName.trim()) return alert("Name required");
        setSaving(true);
        try {
            await discussionService.updateMyForumName(forumName);
            alert("Forum renamed!");
        } catch (e) {
            alert("Failed to rename.");
        }
        setSaving(false);
    }

    async function handleDelete() {
        if (!window.confirm("Delete your forum forever?")) return;
        setSaving(true);
        try {
            await discussionService.deleteMyForum();
            setHasForum(false);
            setForumName("");
            alert("Forum deleted.");
        } catch (e) {
            alert("Failed to delete.");
        }
        setSaving(false);
    }

    return (
        <Backdrop>
            <div className="sp-modal">
                <p className="sp-modal-title">Manage Store Forum</p>
                {loading ? <p>Loading...</p> : (
                    hasForum ? (
                        <>
                            <p style={{marginBottom: "15px"}}>You currently have a store forum with <strong>{subscriberCount}</strong> subscribers.</p>
                            <label className="sp-modal-label">Rename Forum (New Name)</label>
                            <input className="sp-modal-input" value={forumName} onChange={e => setForumName(e.target.value)} placeholder="New Name" />
                            <div className="sp-modal-actions">
                                <button className="sp-modal-btn danger" onClick={handleDelete} disabled={saving}>Delete Forum</button>
                                <button className="sp-modal-btn" onClick={onClose}>Close</button>
                                <button className="sp-modal-btn primary" onClick={handleRename} disabled={saving}>Rename</button>
                            </div>
                        </>
                    ) : (
                        <>
                            <p style={{marginBottom: "15px"}}>You do not have a store forum yet. Create one to engage with customers!</p>
                            <label className="sp-modal-label">Forum Name</label>
                            <input className="sp-modal-input" value={forumName} onChange={e => setForumName(e.target.value)} placeholder="Store Name Community" />
                            <div className="sp-modal-actions">
                                <button className="sp-modal-btn" onClick={onClose}>Cancel</button>
                                <button className="sp-modal-btn primary" onClick={handleCreate} disabled={saving}>Create Forum</button>
                            </div>
                        </>
                    )
                )}
            </div>
        </Backdrop>
    );
}