import { authFetch,fetchNoAuth } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL+"/api/productbrowse";

export async function BrowseProducts(){//FromQuery
    return authFetch(API_URL+"/products", {
        method: "GET"
    });
}
