import { authFetch,fetchNoAuth } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL+"/api/productbrowse";

export async function BrowseProductsApi(params){//FromQuery
    const query = new URLSearchParams(params);
    return fetchNoAuth(API_URL+`/products?${params}`, {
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