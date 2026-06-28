import { authFetch, fetchNoAuth } from "../../../setup/fetch.js";

const BROWSE_URL = process.env.REACT_APP_API_URL + "/api/storebrowse";
const STORE_URL = process.env.REACT_APP_API_URL + "/api/store";
const PRODUCT_BROWSE_URL = process.env.REACT_APP_API_URL + "/api/productbrowse";
const PRODUCT_URL = process.env.REACT_APP_API_URL + "/api/product";

// ── Browse (public) ────────────────────────────────────────────────────────────

export function getStorePageApi(storeId) {
    return fetchNoAuth(`${BROWSE_URL}/storepage?StoreId=${encodeURIComponent(storeId)}`);
}

export function getStoreLocationsApi(storeId) {
    return fetchNoAuth(`${BROWSE_URL}/storelocations/${encodeURIComponent(storeId)}`);
}

export function getStoreReviewsApi(storeId, pageSize = 10, cursorDate = null, cursorId = null) {
    const params = new URLSearchParams({ StoreId: storeId, PageSize: pageSize });
    if (cursorDate) params.append("CursorDate", cursorDate);
    if (cursorId) params.append("CursorId", cursorId);
    return fetchNoAuth(`${BROWSE_URL}/storereviews?${params.toString()}`);
}

export function getSectionProductsApi(storeId, sectionId, page = 1, pageSize = 8, searchTerm = "") {
    const params = new URLSearchParams({
        StoreId: storeId,
        SectionId: sectionId,
        Page: page,
        PageSize: pageSize,
    });
    if (searchTerm) params.append("SearchTerm", searchTerm);
    return fetchNoAuth(`${PRODUCT_BROWSE_URL}/products?${params.toString()}`);
}

export function getAllStoreProductsApi(storeId, page = 1, pageSize = 8, searchTerm = "") {
    const params = new URLSearchParams({
        StoreId: storeId,
        Page: page,
        PageSize: pageSize,
    });
    if (searchTerm) params.append("SearchTerm", searchTerm);
    return fetchNoAuth(`${PRODUCT_BROWSE_URL}/products?${params.toString()}`);
}

// ── Store management (StoreOwner auth required) ────────────────────────────────

export function updateStoreBrandingApi(formData) {
    return authFetch(`${STORE_URL}/branding`, {
        method: "PUT",
        body: formData,
        headers: {} // let browser set multipart boundary
    });
}

export function updateRefundPolicyApi(refundPolicy) {
    return authFetch(`${STORE_URL}/refund-policy`, {
        method: "PUT",
        body: JSON.stringify(refundPolicy),
    });
}

export function deleteRefundPolicyApi() {
    return authFetch(`${STORE_URL}/refund-policy`, { method: "DELETE" });
}

export function createSectionApi(sectionName, displayOrder) {
    return authFetch(`${STORE_URL}/sections`, {
        method: "POST",
        body: JSON.stringify({ sectionName, displayOrder }),
    });
}

export function deleteSectionApi(sectionId) {
    return authFetch(`${STORE_URL}/sections/${encodeURIComponent(sectionId)}`, {
        method: "DELETE",
    });
}

export function updateSectionApi(sectionId, payload) {
    return authFetch(`${STORE_URL}/sections/${encodeURIComponent(sectionId)}`, {
        method: "PUT",
        body: JSON.stringify(payload),
    });
}

export function addProductToSectionApi(sectionId, productId, displayOrder = 0) {
    return authFetch(`${STORE_URL}/sections/${encodeURIComponent(sectionId)}/products`, {
        method: "POST",
        body: JSON.stringify({ productId, displayOrder }),
    });
}

export function removeProductFromSectionApi(sectionId, productId) {
    return authFetch(
        `${STORE_URL}/sections/${encodeURIComponent(sectionId)}/products/${encodeURIComponent(productId)}`,
        { method: "DELETE" }
    );
}

export function updateProductOrderInSectionApi(sectionId, productId, desiredOrder) {
    return authFetch(
        `${STORE_URL}/sections/${encodeURIComponent(sectionId)}/products/${encodeURIComponent(productId)}/order`,
        {
            method: "PUT",
            body: JSON.stringify(desiredOrder),
        }
    );
}

// ── Owner's own products (StoreOwner auth required) ───────────────────────────

export function getMyProductsApi(page = 1, pageSize = 10) {
    return authFetch(`${PRODUCT_URL}/store?page=${page}&pageSize=${pageSize}`);
}

export function getProductDetailsApi(productId) {
    return authFetch(`${PRODUCT_URL}/store/${encodeURIComponent(productId)}`);
}

export function addProductApi(formData) {
    return authFetch(PRODUCT_URL, {
        method: "POST",
        body: formData,
    });
}

export function editProductApi(id, formData) {
    return authFetch(`${PRODUCT_URL}/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: formData,
    });
}

export function deleteProductApi(id) {
    return authFetch(`${PRODUCT_URL}/${encodeURIComponent(id)}`, {
        method: "DELETE"
    });
}

// ── Bulk import (StoreOwner auth required) ────────────────────────────────

export function downloadImportTemplateApi() {
    return authFetch(`${PRODUCT_URL}/import/template`);
}

export function importProductsApi(file) {
    const formData = new FormData();
    formData.append("file", file);
    return authFetch(`${PRODUCT_URL}/import`, {
        method: "POST",
        body: formData,
    });
}