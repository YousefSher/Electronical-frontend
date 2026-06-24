import { GetStoresApi, GetStorePageApi, GetStoreReviewsApi } from "./storeSearchApi";
const MAX_PAGE_SIZE = 50;
function buildQuery(params) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value === undefined || value === null || value === "") return;
        if (Array.isArray(value)) {
            value.forEach(v => query.append(key, v));
        } else {
            query.append(key, value);
        }
    });
    return query;
}
export async function getStores(params) {
    const res = await GetStoresApi(buildQuery({
        Name: params.Name ?? "",
        Specialty: params.Specialty ?? "",
        Latitude: params.Latitude ? Number(params.Latitude) : null,
        Longitude: params.Longitude ? Number(params.Longitude) : null,
        SortBy: params.SortBy ?? "rating",
        SortAscending: params.SortAscending ?? false,
        Page: Number(params.Page) || 1,
        PageSize: Math.min(params.pageSize ?? 20, MAX_PAGE_SIZE)
    }));
    const data = await res.json();
    if (!res.ok) {
        const error = new Error(data.message || "Failed to fetch stores");
        error.status = res.status || 500;
        throw error;
    }
    return data;
}

export async function getStorePage(params) {
    const res = await GetStorePageApi(buildQuery(params));
    const data = await res.json();
    if (!res.ok) {
        const error = new Error(data.message || "Failed to fetch store page");
        error.status = res.status || 500;
        throw error;
    }
    return data;
}

export async function getStoreReviews(params) {
    const res = await GetStoreReviewsApi(buildQuery(params));
    const data = await res.json();
    if (!res.ok) {
        const error = new Error(data.message || "Failed to fetch store reviews");
        error.status = res.status || 500;
        throw error;
    }
    return data;
}