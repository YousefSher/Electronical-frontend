import {
    getStorePageApi,
    getStoreReviewsApi,
    getSectionProductsApi,
    getAllStoreProductsApi,
    updateStoreBrandingApi,
    updateRefundPolicyApi,
    deleteRefundPolicyApi,
    createSectionApi,
    deleteSectionApi,
    updateSectionApi,
    addProductToSectionApi,
    removeProductFromSectionApi,
    updateProductOrderInSectionApi,
    getMyProductsApi,
    getProductDetailsApi,
    addProductApi,
    editProductApi,
    deleteProductApi,
    downloadImportTemplateApi,
    importProductsApi,
} from "./storePageApi.js";
import { authFetch } from "../../../setup/fetch.js";

async function parseJson(response) {
    const text = await response.text();
    if (!text) return null;
    try { return JSON.parse(text); } catch { return text; }
}

// ── Public browse ──────────────────────────────────────────────────────────────

export async function getStorePage(storeId) {
    const res = await getStorePageApi(storeId);
    const data = await parseJson(res);
    if (!res.ok) throw new Error(data?.message || "Failed to load store page");
    return data;
}

export async function getStoreReviews(storeId, pageSize = 10, cursorDate = null, cursorId = null) {
    const res = await getStoreReviewsApi(storeId, pageSize, cursorDate, cursorId);
    const data = await parseJson(res);
    if (!res.ok) throw new Error(data?.message || "Failed to load reviews");
    return {
        items: data?.items ?? [],
        hasMore: data?.hasMore ?? false,
        nextCursorDate: data?.nextCursorDate ?? null,
        nextCursorId: data?.nextCursorId ?? null,
    };
}

export async function getSectionProducts(storeId, sectionId, page = 1, pageSize = 8, searchTerm = "") {
    const res = await getSectionProductsApi(storeId, sectionId, page, pageSize, searchTerm);
    const data = await parseJson(res);
    if (!res.ok) throw new Error(data?.message || "Failed to load section products");
    return {
        products: data?.items ?? [],
        hasNextPage: data ? (data.page < data.totalPages) : false,
    };
}

export async function getAllStoreProducts(storeId, page = 1, pageSize = 8, searchTerm = "") {
    const res = await getAllStoreProductsApi(storeId, page, pageSize, searchTerm);
    const data = await parseJson(res);
    if (!res.ok) throw new Error(data?.message || "Failed to load products");
    return {
        products: data?.items ?? [],
        hasNextPage: data ? (data.page < data.totalPages) : false,
    };
}

// ── Owner mutations ────────────────────────────────────────────────────────────

export async function updateStoreBranding(logoFile, bannerFile) {
    const formData = new FormData();
    if (logoFile) formData.append("Logo", logoFile);
    if (bannerFile) formData.append("Banner", bannerFile);
    const response = await authFetch(`${process.env.REACT_APP_API_URL}/api/store/branding`, {
        method: "PUT",
        body: formData
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to update branding");
    }
    const message = await response.text();
    console.log("Success message:", message);
    return {};
}

export async function updateRefundPolicy(text) {
    const res = await updateRefundPolicyApi(text);
    const data = await parseJson(res);
    if (!res.ok) throw new Error(data?.message || "Failed to update refund policy");
    return data;
}

export async function deleteRefundPolicy() {
    const res = await deleteRefundPolicyApi();
    const data = await parseJson(res);
    if (!res.ok) throw new Error(data?.message || "Failed to delete refund policy");
    return data;
}

export async function createSection(sectionName, displayOrder) {
    const res = await createSectionApi(sectionName, displayOrder);
    const data = await parseJson(res);
    if (!res.ok) throw new Error(data?.message || "Failed to create section");
    return data;
}

export async function deleteSection(sectionId) {
    const res = await deleteSectionApi(sectionId);
    const data = await parseJson(res);
    if (!res.ok) throw new Error(data?.message || "Failed to delete section");
    return data;
}

export async function updateSection(sectionId, payload) {
    const res = await updateSectionApi(sectionId, payload);
    const data = await parseJson(res);
    if (!res.ok) throw new Error(data?.message || "Failed to update section");
    return data;
}

export async function addProductToSection(sectionId, productId, displayOrder = 0) {
    const res = await addProductToSectionApi(sectionId, productId, displayOrder);
    const data = await parseJson(res);
    if (!res.ok) throw new Error(data?.message || "Failed to add product to section");
    return data;
}

export async function removeProductFromSection(sectionId, productId) {
    const res = await removeProductFromSectionApi(sectionId, productId);
    const data = await parseJson(res);
    if (!res.ok) throw new Error(data?.message || "Failed to remove product from section");
    return data;
}

export async function updateProductOrderInSection(sectionId, productId, desiredOrder) {
    const res = await updateProductOrderInSectionApi(sectionId, productId, desiredOrder);
    const data = await parseJson(res);
    if (!res.ok) throw new Error(data?.message || "Failed to reorder product");
    return data;
}

export async function getMyProducts(page = 1, pageSize = 10) {
    const res = await getMyProductsApi(page, pageSize);
    const data = await parseJson(res);
    if (!res.ok) throw new Error(data?.message || "Failed to load your products");
    return data;
}

export async function getProductDetails(productId) {
    const res = await getProductDetailsApi(productId);
    const data = await parseJson(res);
    if (!res.ok) throw new Error(data?.message || "Failed to load product details");
    return data;
}

export async function addProduct(formData) {
    const res = await addProductApi(formData);
    const data = await parseJson(res);

    if (!res.ok) {
        console.error("Raw Backend Error:", data);
        if (data && Array.isArray(data.errors)) {
            const msgs = data.errors.map(e => e.message || e.Message || JSON.stringify(e)).join("\n");
            if (msgs) throw new Error(msgs);
        }
        if (data && data.errors && typeof data.errors === 'object') {
            const msgs = Object.values(data.errors).flat().join("\n");
            if (msgs) throw new Error(msgs);
        }
        if (data && data.error) {
            throw new Error(data.error.message || data.error.Message);
        }
        throw new Error(data?.message || data?.title || "Failed to add product");
    }

    return data;
}

export async function editProduct(id, formData) {
    const res = await editProductApi(id, formData);
    const data = await parseJson(res);
    if (!res.ok) {
        console.error("Raw Backend Error:", data);
        if (data && Array.isArray(data.errors)) {
            const msgs = data.errors.map(e => e.message || e.Message || JSON.stringify(e)).join("\n");
            if (msgs) throw new Error(msgs);
        }
        if (data && data.errors && typeof data.errors === 'object') {
            const msgs = Object.values(data.errors).flat().join("\n");
            if (msgs) throw new Error(msgs);
        }
        if (data && data.error) {
            throw new Error(data.error.message || data.error.Message);
        }
        throw new Error(data?.message || data?.title || "Failed to edit product");
    }
    return data;
}

export async function deleteProduct(id) {
    const res = await deleteProductApi(id);
    const data = await parseJson(res);
    if (!res.ok) {
        if (data && data.errors) {
            const msgs = Object.values(data.errors).flat().join("\n");
            throw new Error(msgs);
        }
        throw new Error(data?.message || data?.title || "Failed to delete product");
    }
    return data;
}

// ── Bulk import ─────────────────────────────────────────────────────────────

export async function downloadImportTemplate() {
    const res = await downloadImportTemplateApi();
    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to download template");
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ProductImportTemplate.xlsx";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

export async function importProducts(file) {
    const res = await importProductsApi(file);
    const data = await parseJson(res);
    if (!res.ok) {
        if (data && data.errors) {
            const msgs = Object.values(data.errors).flat().join("\n");
            throw new Error(msgs);
        }
        throw new Error(data?.message || data?.title || "Failed to import products");
    }
    return data;
}