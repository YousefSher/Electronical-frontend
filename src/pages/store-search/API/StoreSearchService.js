import {GetStoresApi,GetStorePageApi,GetStoreReviewsApi} from "./storeSearchApi";

export async function getStores(params){
    return GetStoresApi(buildQuery(params));
}

export async function getStorePage(params){
    return GetStorePageApi(buildQuery(params));
}

export async function getStoreReviews(params){
    return GetStoreReviewsApi(buildQuery(params));
}