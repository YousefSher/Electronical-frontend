import {useState} from "react";
export default function CategoryFilter({ categories, onChange }) {
    const [selectedParent, setSelectedParent] = useState("");
    const [selectedChild,  setSelectedChild]  = useState("");
    const parentOptions = categories;
    const childOptions  = categories.find(c => c.name === selectedParent)?.children ?? [];
    function handleParentChange(e) {
        setSelectedParent(e.target.value);
        setSelectedChild("");
        onChange({ category: e.target.value, subcategory: "" });
    }
    function handleChildChange(e) {
        setSelectedChild(e.target.value);
        onChange({ category: selectedParent, subcategory: e.target.value });
    }
    return (
        <div className="product-search-filter-group">
            <label className="product-search-label">Category</label>
            <select className="product-search-select full" value={selectedParent} onChange={handleParentChange}>
                <option value="">All Categories</option>
                {parentOptions.map(c => (
                    <option key={c.name} value={c.name}>{c.name}</option>
                ))}
            </select>
            {childOptions.length > 0 && (
                <>
                    <label className="product-search-label">Subcategory</label>
                    <select className="product-search-select full" value={selectedChild} onChange={handleChildChange}>
                        <option value="">All</option>
                        {childOptions.map(c => (
                            <option key={c.name} value={c.name}>{c.name}</option>
                        ))}
                    </select>
                </>
            )}
        </div>
    );
}