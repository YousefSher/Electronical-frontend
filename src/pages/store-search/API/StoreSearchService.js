import {GetStoresApi,GetStorePageApi,GetStoreReviewsApi} from "./storeSearchApi";

export async function getStores(params){
    const res = await  GetStoresApi(buildQuery(params));
    const data = await res.json();
    if (!res.ok) {
        const error = new Error(data.message||"Failed to fetch stores");
        error.status = res.status || 500;
        throw error;
    }
    return data;
}

export async function getStorePage(params){
    const res = await GetStorePageApi(buildQuery(params));
    const data = await res.json();
    if (!res.ok) {
        const error = new Error(data.message||"Failed to fetch store page");
        error.status = res.status || 500;
        throw error;
    }
    return data;
}

export async function getStoreReviews(params){
    const res = await GetStoreReviewsApi(buildQuery(params));
    const data = await res.json();
    if (!res.ok) {
        const error = new Error(data.message||"Failed to fetch store reviews");
        error.status = res.status || 500;
        throw error;
    }
    return data;
}