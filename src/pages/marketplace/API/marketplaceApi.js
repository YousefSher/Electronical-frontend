import { authFetch, fetchNoAuth } from "../../../setup/fetch.js";

const BROWSE_API_URL = process.env.REACT_APP_API_URL + "/api/marketplace/browse";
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
    return authFetch(`${BROWSE_API_URL}/listings`, {
        method: "POST",
        body: JSON.stringify(request),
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
