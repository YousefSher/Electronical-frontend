import { fetchNoAuth } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL + "/api/storebrowse";

export async function GetStoresApi(params) {
    return fetchNoAuth(API_URL + `/stores?${params}`, {
        method: "GET"
    });
}
export async function GetStorePageApi(params) {
    return fetchNoAuth(API_URL + `/storepage?${params}`, {
        method: "GET"
    });
}
export async function GetStoreReviewsApi(params) {
    return fetchNoAuth(API_URL + `/storereviews?${params}`, {
        method: "GET"
    });
}
