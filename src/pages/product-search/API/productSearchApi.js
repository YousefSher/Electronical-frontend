import { authFetch,fetchNoAuth } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL+"/api/productbrowse";

export async function BrowseProducts(query){//FromQuery
    return fetchNoAuth(API_URL+"/products?" + (query?.toString() ?? ""), {
        method: "GET"
    });
}
export async function getCategoriesApi(){//FromQuery
    return fetchNoAuth(API_URL+"/categories", {
        method: "GET"
    });
}