import { authFetch, fetchNoAuth } from "../../../setup/fetch.js";

const BROWSE_API_URL = process.env.REACT_APP_API_URL + "/api/marketplace/browse";
const DASHBOARD_API_URL = process.env.REACT_APP_API_URL + "/api/marketplace/dashboard";
const BIDDING_API_URL = process.env.REACT_APP_API_URL + "/api/marketplace/bidding";

// Search/browse listings (public access)
export async function SearchListingsApi(params) {
    const query = new URLSearchParams(params);
    return fetchNoAuth(`${BROWSE_API_URL}/listings?${query}`, { method: "GET" });
}

// Get listing page details (public access)
export async function GetListingPageApi(listingId) {
    return fetchNoAuth(`${BROWSE_API_URL}/listings/${listingId}`, { method: "GET" });
}

// Create listing (requires authentication)
export async function CreateListingApi(request) {
    const formData = new FormData();
    if (request.productName) formData.append("ProductName", request.productName);
    if (request.description) formData.append("Description", request.description);
    if (request.productCondition) formData.append("ProductCondition", request.productCondition);
    if (request.primaryImage) formData.append("PrimaryImage", request.primaryImage);
    if (request.images && request.images.length > 0) {
        request.images.forEach((image) => {
            formData.append("Images", image);
        });
    }
    return authFetch(`${BROWSE_API_URL}/listings`, {
        method: "POST",
        body: formData,
    });
}

// Update listing (requires authentication)
export async function UpdateListingApi(listingId, request) {
    const formData = new FormData();
    if (request.productName !== undefined) formData.append("ProductName", request.productName);
    if (request.description !== undefined) formData.append("Description", request.description);
    if (request.productCondition !== undefined) formData.append("ProductCondition", request.productCondition);
    if (request.primaryImage !== undefined && request.primaryImage !== null) {
        formData.append("PrimaryImage", request.primaryImage);
    }
    if (request.images !== undefined && request.images.length > 0) {
        request.images.forEach((image) => {
            formData.append("Images", image);
        });
    }
    return authFetch(`${DASHBOARD_API_URL}/my-listings/${listingId}`, {
        method: "PATCH",
        body: formData,
    });
}

// Delete listing (requires authentication)
export async function DeleteListingApi(listingId) {
    return authFetch(`${DASHBOARD_API_URL}/my-listings/${listingId}`, {
        method: "DELETE",
    });
}

// Ask question on listing (requires StoreOwner role)
export async function AskQuestionApi(request) {
    return authFetch(`${BROWSE_API_URL}/listings/question`, {
        method: "POST",
        body: JSON.stringify(request),
    });
}

// Answer question on listing (requires authentication)
export async function AnswerQuestionApi(request) {
    return authFetch(`${BROWSE_API_URL}/listings/answer`, {
        method: "POST",
        body: JSON.stringify(request),
    });
}

// Place bid on listing (requires StoreOwner role)
export async function PlaceBidApi(request) {
    return authFetch(`${BIDDING_API_URL}/place`, {
        method: "POST",
        body: JSON.stringify(request),
    });
}

// Accept bid on listing (requires authentication)
export async function AcceptBidApi(request) {
    return authFetch(`${BIDDING_API_URL}/accept`, {
        method: "POST",
        body: JSON.stringify(request),
    });
}

// Update bid on listing (requires authentication, must be bid owner)
export async function UpdateBidApi(bidId, request) {
    return authFetch(`${DASHBOARD_API_URL}/my-bids/${bidId}`, {
        method: "PATCH",
        body: JSON.stringify(request),
    });
}

// Withdraw bid on listing (requires authentication, must be bid owner)
export async function WithdrawBidApi(bidId) {
    return authFetch(`${DASHBOARD_API_URL}/my-bids/${bidId}`, {
        method: "DELETE",
    });
}
