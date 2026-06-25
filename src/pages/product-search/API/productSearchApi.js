import { authFetch,fetchNoAuth } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL+"/api/productbrowse";

<<<<<<< HEAD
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
=======
export async function BrowseProducts(query){//FromQuery
    return fetchNoAuth(API_URL+"/products?" + (query?.toString() ?? ""), {
>>>>>>> d725b649fac24ae05107a8bb6fc8c3cf3f73f499
        method: "GET"
    });
}
export async function getCategoriesApi(){//FromQuery
    return fetchNoAuth(API_URL+"/categories", {
        method: "GET"
    });
}
export async function GetStorePageApi(params){
    const query = new URLSearchParams(params);
    return fetchNoAuth(API_URL+`/products?${params}`, {
        method: "GET"
    });
}