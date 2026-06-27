import { authFetch,fetchNoAuth } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL+"/api/productbrowse";

export async function BrowseProductsApi(params) {
    const query = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
        if (value === null || value === undefined || value === "") return;

        if (Array.isArray(value)) {
            value.forEach(v => query.append(key, v));
        } else {
            query.append(key, value);
        }
    });

    return fetchNoAuth(`${API_URL}/products?${query.toString()}`, {
        method: "GET"
    });
}
export async function getCategoriesApi(){//FromQuery
    return fetchNoAuth(API_URL+"/categories", {
        method: "GET"
    });
}
export async function getStorePageApi(params){
    const query = new URLSearchParams(params);
    return fetchNoAuth(API_URL+`/products?${params}`, {
        method: "GET"
    });
}
