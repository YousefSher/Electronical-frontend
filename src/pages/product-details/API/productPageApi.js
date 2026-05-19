import { authFetch,fetchNoAuth } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL+"/api/productbrowse";

export async function GetProductPage(params) {
    const query = new URLSearchParams(params);
    return fetchNoAuth(`${API_URL}/products/productpage?${query}`, {
        method: "GET"
    });
}

// FromQuery
export async function GetProductReviews(params) {
    const query = new URLSearchParams(params);
    return fetchNoAuth(`${API_URL}/products/productreviews?${query}`, {
        method: "GET"
    });
}

// FromQuery
export async function GetProductQuestions(params) {
    const query = new URLSearchParams(params);
    return fetchNoAuth(`${API_URL}/products/productquestions?${query}`, {
        method: "GET"
    });
}

// from body  authorize
export async function PostQuestion(request) {
    return authFetch(`${API_URL}/products/question`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request)
    });
}

// From body + authorize store owner
export async function PostAnswer(request) {
    return authFetch(`${API_URL}/products/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request)
    });
}
