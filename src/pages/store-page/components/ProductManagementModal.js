import React, { useState, useEffect } from "react";
import { addProduct, editProduct, getProductDetails } from "../API/storePageService.js";
import { getCategoriesApi } from "../../../pages/product-search/API/productSearchApi.js";

export function ProductManagementModal({ existingProduct, onClose, onSave }) {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [wasSubmitted, setWasSubmitted] = useState(false);

    const [form, setForm] = useState({
        ProductName: "",
        Description: "",
        Brand: "",
        CategoryID: "",
        Price: 0,
        ProductCondition: "New",
        Stock: 0,
        WeightKg: 1,
        LengthCm: 10,
        WidthCm: 10,
        HeightCm: 10,
    });

    const [imageFile, setImageFile] = useState(null);
    const [tags, setTags] = useState([]);
    const [tagInput, setTagInput] = useState("");
    const [attributes, setAttributes] = useState([]);
    const [attrName, setAttrName] = useState("");
    const [attrValue, setAttrValue] = useState("");

    // Load full details for existing product
    useEffect(() => {
        if (!existingProduct) return;
        const productId = existingProduct.Id || existingProduct.id;
        if (!productId) return;

        setLoading(true);
        getProductDetails(productId).then(data => {
            setForm({
                ProductName: data.ProductName || data.productName || "",
                Description: data.Description || data.description || "",
                Brand: data.Brand || data.brand || "",
                CategoryID: data.CategoryID || data.categoryId || "",
                Price: data.Price || data.price || 0,
                ProductCondition: data.ProductCondition || data.productCondition || "New",
                Stock: data.Stock || data.stock || 0,
                WeightKg: data.WeightKg || data.weightKg || 1,
                LengthCm: data.LengthCm || data.lengthCm || 10,
                WidthCm: data.WidthCm || data.widthCm || 10,
                HeightCm: data.HeightCm || data.heightCm || 10,
            });
            setTags(data.Tags || data.tags || []);
            setAttributes(data.Attributes || data.attributes || []);
        }).catch(err => {
            setError(err.message || "Failed to load product details");
        }).finally(() => {
            setLoading(false);
        });
    }, [existingProduct]);

    useEffect(() => {
        getCategoriesApi().then(res => res.json()).then(data => {
            const flatten = (cats) => cats.flatMap(c => [{
                id: c.categoryId || c.CategoryId || c.id || c.Id,
                name: c.categoryName || c.CategoryName || c.name || c.Name
            }, ...flatten(c.subCategories || c.SubCategories || c.children || c.Children || [])]);

            const rawCats = data.categories || data.items || data || [];
            console.log("Raw Categories from API:", rawCats);
            setCategories(flatten(rawCats));
        }).catch(e => console.error(e));
    }, []);

    function handleChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    function handleAddTag() {
        if (tagInput.trim() && !tags.includes(tagInput.trim())) {
            setTags([...tags, tagInput.trim()]);
        }
        setTagInput("");
    }

    function handleRemoveTag(tag) {
        setTags(tags.filter(t => t !== tag));
    }

    function handleAddAttr() {
        if (attrName.trim() && attrValue.trim()) {
            setAttributes([...attributes, { attributeName: attrName.trim(), attributeValue: attrValue.trim() }]);
            setAttrName("");
            setAttrValue("");
        }
    }

    function handleRemoveAttr(idx) {
        setAttributes(attributes.filter((_, i) => i !== idx));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const formData = new FormData();
            Object.entries(form).forEach(([k, v]) => formData.append(k, v));

            if (imageFile) formData.append("ProductImage", imageFile);
            tags.forEach(t => {
                formData.append("Tags", t);
            });
            attributes.forEach(a => {
                const dtoObject = {
                    AttributeName: a.attributeName || a.AttributeName,
                    AttributeValue: a.attributeValue || a.AttributeValue
                };
                formData.append("Attributes", JSON.stringify(dtoObject));
            });

            if (existingProduct) {
                const res = await editProduct(existingProduct.Id || existingProduct.id, formData);
                onSave(res);
            } else {
                const res = await addProduct(formData);
                onSave(res);
            }
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="sp-modal-backdrop" onClick={onClose}>
            <div className="sp-modal sp-modal-lg" onClick={e => e.stopPropagation()}>

                <h3 className="sp-modal-title">{existingProduct ? "Edit Product" : "Create Product"}</h3>

                { }
                {error && (
                    <div style={{
                        backgroundColor: "#fee2e2",
                        color: "#b91c1c",
                        padding: "12px",
                        borderRadius: "6px",
                        marginBottom: "16px",
                        border: "1px solid #f87171",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "8px",
                        whiteSpace: "pre-line"
                    }}>
                        <span style={{ fontSize: "1.2rem", lineHeight: "1.2rem" }}>⚠</span>
                        <div>
                            <strong>Error:</strong>
                            <div style={{ marginTop: "4px" }}>{error}</div>
                        </div>
                    </div>
                )}
                <form id="product-management-form" onSubmit={handleSubmit} className={wasSubmitted ? "sp-form-submitted" : ""} style={{ maxHeight: "60vh", overflowY: "auto", paddingRight: "8px" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                        <div>
                            <label className="sp-modal-label">Product Name</label>
                            <input className="sp-modal-input" required name="ProductName" value={form.ProductName} onChange={handleChange} />
                        </div>
                        <div>
                            <label className="sp-modal-label">Brand</label>
                            <input className="sp-modal-input" required name="Brand" value={form.Brand} onChange={handleChange} />
                        </div>
                        <div>
                            <label className="sp-modal-label">Category</label>
                            <select className="sp-modal-input" required name="CategoryID" value={form.CategoryID} onChange={handleChange}>
                                <option value="">Select Category</option>
                                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="sp-modal-label">Condition</label>
                            <select className="sp-modal-input" required name="ProductCondition" value={form.ProductCondition} onChange={handleChange}>
                                <option value="New">New</option>
                                <option value="Refurbished">Refurbished</option>
                            </select>
                        </div>
                        <div>
                            <label className="sp-modal-label">Price ($)</label>
                            <input className="sp-modal-input" required type="number" step="0.01" min="0.01" name="Price" value={form.Price} onChange={handleChange} />
                        </div>
                        <div>
                            <label className="sp-modal-label">Stock</label>
                            <input className="sp-modal-input" required type="number" min="1" name="Stock" value={form.Stock} onChange={handleChange} />
                        </div>
                        <div>
                            <label className="sp-modal-label">Weight (kg)</label>
                            <input className="sp-modal-input" required type="number" step="0.01" min="0.01" name="WeightKg" value={form.WeightKg} onChange={handleChange} />
                        </div>
                        <div>
                            <label className="sp-modal-label">Dimensions (L x W x H cm)</label>
                            <div style={{ display: "flex", gap: "4px" }}>
                                <input className="sp-modal-input" required type="number" step="0.1" name="LengthCm" value={form.LengthCm} onChange={handleChange} placeholder="L" />
                                <input className="sp-modal-input" required type="number" step="0.1" name="WidthCm" value={form.WidthCm} onChange={handleChange} placeholder="W" />
                                <input className="sp-modal-input" required type="number" step="0.1" name="HeightCm" value={form.HeightCm} onChange={handleChange} placeholder="H" />
                            </div>
                        </div>
                    </div>

                    <label className="sp-modal-label">Description</label>
                    <textarea className="sp-modal-textarea" required name="Description" value={form.Description} onChange={handleChange} />

                    <label className="sp-modal-label">Product Image</label>
                    <input type="file" className="sp-modal-input" accept="image/*" onChange={e => setImageFile(e.target.files[0])} style={{ padding: "6px" }} />

                    <div style={{ marginTop: "16px" }}>
                        <label className="sp-modal-label">Tags</label>
                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "8px" }}>
                            {tags.map(t => (
                                <span key={t} style={{ background: "#e2e8f0", padding: "4px 8px", borderRadius: "4px", fontSize: "0.8rem", display: "flex", alignItems: "center", gap: "4px" }}>
                                    {t} <button type="button" onClick={() => handleRemoveTag(t)} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b" }}>×</button>
                                </span>
                            ))}
                        </div>
                        <div style={{ display: "flex", gap: "8px" }}>
                            <input className="sp-modal-input" value={tagInput} onChange={e => setTagInput(e.target.value)} placeholder="Add a tag..." />
                            <button type="button" className="sp-modal-btn" onClick={handleAddTag}>Add</button>
                        </div>
                    </div>

                    <div style={{ marginTop: "16px" }}>
                        <label className="sp-modal-label">Attributes (e.g., Color: Red)</label>
                        {attributes.map((a, i) => (
                            <div key={i} style={{ display: "flex", gap: "8px", marginBottom: "4px" }}>
                                <input className="sp-modal-input" value={a.attributeName} readOnly />
                                <input className="sp-modal-input" value={a.attributeValue} readOnly />
                                <button type="button" className="sp-modal-btn danger" onClick={() => handleRemoveAttr(i)}>X</button>
                            </div>
                        ))}
                        <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                            <input className="sp-modal-input" value={attrName} onChange={e => setAttrName(e.target.value)} placeholder="Name (e.g. Storage)" />
                            <input className="sp-modal-input" value={attrValue} onChange={e => setAttrValue(e.target.value)} placeholder="Value (e.g. 256GB)" />
                            <button type="button" className="sp-modal-btn" onClick={handleAddAttr}>Add</button>
                        </div>
                    </div>
                </form>

                <div className="sp-modal-actions">
                    <button type="button" className="sp-modal-btn" onClick={onClose} disabled={loading}>Cancel</button>
                    <button type="submit" form="product-management-form" className="sp-modal-btn primary" onClick={() => setWasSubmitted(true)} disabled={loading}>
                        {loading ? "Saving..." : "Save Product"}
                    </button>
                </div>
            </div>
        </div>
    );
}
