import { authFetch, fetchNoAuth } from "../../../setup/fetch.js";
import { handleResult } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL + "/api/productbrowse";
const API_URL_CART = process.env.REACT_APP_API_URL+"/api/cart";
const API_URL_REVIEW = process.env.REACT_APP_API_URL+"/api/review";
export function getProductPageApi(ProductId) {
    const params = new URLSearchParams({
        ProductId
    });

    return fetchNoAuth(`${API_URL}/productpage?${params.toString()}`);
}

export function getProductReviewsApi(ProductId,PageSize = 10,LastReviewDate = null,LastReviewId = null) {
    const params = new URLSearchParams({
        ProductId,
        PageSize,
    });
    if (LastReviewDate) params.append("LastReviewDate", LastReviewDate);
    if (LastReviewId) params.append("LastReviewId", LastReviewId);
    return fetchNoAuth(`${API_URL}/productreviews?${params.toString()}`);
}

export function getProductQuestionsApi(ProductId,PageSize = 10,LastQuestionDate = null,LastQuestionId = null) {
    const params = new URLSearchParams({
        ProductId,
        PageSize,
    });
    if (LastQuestionDate) params.append("LastQuestionDate", LastQuestionDate);
    if (LastQuestionId) params.append("LastQuestionId", LastQuestionId);
    return fetchNoAuth(`${API_URL}/productquestions?${params.toString()}`);
}

export function postQuestionApi(ProductId, CustomerUserId, Question) {
    return authFetch(`${API_URL}/question`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            ProductId,
            CustomerUserId,
            Question
        })
    });
}

export function postAnswerApi(QuestionId, StoreOwnerUserId, Answer) {
    return authFetch(`${API_URL}/answer`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            QuestionId,
            StoreOwnerUserId,
            Answer
        })
    });
}

export function addToCartApi(productId,quantity){
    return authFetch(`${API_URL_CART}/items`, {
        method: "PATCH",
        body: JSON.stringify({ ProductId:productId,Quantity:quantity })
    });
}
// CreateProductReview
export async function CreateProductReviewApi(productId, rating, reviewText) {
    const response = await authFetch(`${API_URL}/review/${productId}`, {
        method: "POST",
        body: JSON.stringify({ rating, reviewText })
    });
    return await handleResult(response, "Failed to create review");
}
// EditProductReview
export async function EditProductReviewApi(reviewId, rating, reviewText) {
    const response = await authFetch(`${API_URL}/review/${reviewId}`, {
        method: "PUT",
        body: JSON.stringify({ rating, reviewText })
    });
    return await handleResult(response, "Failed to edit review");
}
// DeleteProductReview
export async function DeleteProductReviewApi(reviewId) {
    const response = await authFetch(`${API_URL}/review/${reviewId}`, {
        method: "DELETE"
    });
    return await handleResult(response, "Failed to delete review");
}