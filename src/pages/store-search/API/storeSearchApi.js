import { authFetch, fetchNoAuth } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL + "/api/storebrowse";

export async function GetStoresApi(params) {
    const query = new URLSearchParams(params);
    return fetchNoAuth(API_URL + `/stores?${params}`, {
        method: "GET"
    });
}
export async function GetStorePageApi(params) {
    const query = new URLSearchParams(params);
    return fetchNoAuth(API_URL + `/storepage?${params}`, {
        method: "GET"
    });
}
export async function GetStoreReviewsApi(params) {
    const query = new URLSearchParams(params);

    return fetchNoAuth(API_URL + `/storereviews?${params}`, {
        method: "GET"
    });
}
