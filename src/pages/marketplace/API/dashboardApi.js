import { authFetch } from "../../../setup/fetch.js";

export async function getMyListings(params = {}) {
    const queryParams = new URLSearchParams();
    if (params.state) queryParams.append("state", params.state);
    if (params.searchTerm) queryParams.append("searchTerm", params.searchTerm);
    queryParams.append("sortBy", params.sortBy || "newest");
    
    const response = await authFetch(
        `${process.env.REACT_APP_API_URL}/api/marketplace/dashboard/my-listings?${queryParams.toString()}`,
        {
            method: "GET",
        }
    );
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to fetch listings");
    }
    
    const data = await response.json();
    return data.data || data;
}

export async function getMyBids(params = {}) {
    const queryParams = new URLSearchParams();
    if (params.searchTerm) queryParams.append("searchTerm", params.searchTerm);
    if (params.listingState) queryParams.append("listingState", params.listingState);
    queryParams.append("sortBy", params.sortBy || "newest");
    
    const response = await authFetch(
        `${process.env.REACT_APP_API_URL}/api/marketplace/dashboard/my-bids?${queryParams.toString()}`,
        {
            method: "GET",
        }
    );
    
    if (!response.ok) {
        // Try to parse error, but handle empty response
        let errorMessage = "Failed to fetch bids";
        try {
            const error = await response.json();
            errorMessage = error.message || errorMessage;
        } catch (e) {
            // If response is empty or not JSON, use status text
            errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
    }
    
    const data = await response.json();
    return data.data || data;
}
