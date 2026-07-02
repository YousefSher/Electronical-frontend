import { authFetch, fetchNoAuth } from "../../../setup/fetch.js";
import { handleResult } from "../../../setup/fetch.js";
const API_URL_REVIEW = process.env.REACT_APP_API_URL+"/api/review";
export async function CreateStoreReviewApi(storeId, rating, reviewText,orderId) {
    const response = await authFetch(`${API_URL_REVIEW}/store/${storeId}`, {
        method: "POST",
        body: JSON.stringify({ rating, reviewText,orderId })
    });
    return await handleResult(response, "Failed to create review");
}
export async function EditStoreReviewApi(reviewId, rating, reviewText) {
    const response = await authFetch(`${API_URL_REVIEW}/store/${reviewId}`, {
        method: "PUT",
        body: JSON.stringify({ rating, reviewText })
    });
    return await handleResult(response, "Failed to edit review");
}
export async function DeleteStoreReviewApi(reviewId) {
    const response = await authFetch(`${API_URL_REVIEW}/store/${reviewId}`, {
        method: "DELETE"
    });
    return await handleResult(response, "Failed to delete review");
}