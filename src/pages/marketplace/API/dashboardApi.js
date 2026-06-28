import { authFetch } from "../../../setup/fetch.js";
import { handleApiResponse } from "../../../setup/api-helpers.js";

export async function getMyListings(params = {}) {
    const queryParams = new URLSearchParams();
    if (params.state) queryParams.append("state", params.state);
    if (params.searchTerm) queryParams.append("searchTerm", params.searchTerm);
    queryParams.append("sortBy", params.sortBy || "newest");
    queryParams.append("page", params.page || 1);
    queryParams.append("pageSize", params.pageSize || 50); // Use max page size by default
    
    const response = await authFetch(
        `${process.env.REACT_APP_API_URL}/api/marketplace/dashboard/my-listings?${queryParams.toString()}`,
        {
            method: "GET",
        }
    );
    
    let data = await handleApiResponse(response, "Failed to fetch listings");
    data = data?.data || data;
    // Unwrap $values
    if (Array.isArray(data)) return data;
    return data?.$values || data?.items || data?.listings || [];
}

export async function getMyBids(params = {}) {
    const queryParams = new URLSearchParams();
    if (params.searchTerm) queryParams.append("searchTerm", params.searchTerm);
    if (params.listingState) queryParams.append("listingState", params.listingState);
    queryParams.append("sortBy", params.sortBy || "newest");
    queryParams.append("page", params.page || 1);
    queryParams.append("pageSize", params.pageSize || 50); // Use max page size by default
    
    const response = await authFetch(
        `${process.env.REACT_APP_API_URL}/api/marketplace/dashboard/my-bids?${queryParams.toString()}`,
        {
            method: "GET",
        }
    );
    
    let data = await handleApiResponse(response, "Failed to fetch bids");
    data = data?.data || data;
    // Unwrap $values
    if (Array.isArray(data)) return data;
    return data?.$values || data?.items || data?.bids || [];
}
