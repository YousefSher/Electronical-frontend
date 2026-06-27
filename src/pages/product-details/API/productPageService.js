import {
    getProductPageApi,
    getProductReviewsApi,
    getProductQuestionsApi,
    postQuestionApi,
    postAnswerApi,
    CreateProductReviewApi,
    EditProductReviewApi,
    DeleteProductReviewApi,
} from "./productPageApi";

import { handleResult } from "../../../setup/fetch";
export async function getProductPage(productId) {
    try {
        const res = await getProductPageApi(productId);
        return await handleResult(res, "Failed to fetch product page");
    } catch (err) {
        const error = new Error(err.message || "Error fetching product page");
        error.status = err.status;
        throw error;
    }
}

export async function getProductReviews(
    productId,
    pageSize = 10,
    lastReviewDate = null,
    lastReviewId = null
) {
    try {
        const res = await getProductReviewsApi(
            productId,
            pageSize,
            lastReviewDate,
            lastReviewId
        );
        return await handleResult(res, "Failed to fetch reviews");
    } catch (err) {
        const error = new Error(err.message || "Error fetching reviews");
        error.status = err.status;
        throw error;
    }
}

export async function getProductQuestions(
    productId,
    pageSize = 10,
    lastQuestionDate = null,
    lastQuestionId = null
) {
    try {
        const res = await getProductQuestionsApi(
            productId,
            pageSize,
            lastQuestionDate,
            lastQuestionId
        );
        return await handleResult(res, "Failed to fetch product questions");
    } catch (err) {
        const error = new Error(err.message || "Error fetching product questions");
        error.status = err.status;
        throw error;
    }
}

export async function postQuestion(
    productId,
    customerUserId,
    question
) {
    try {
        const res = await postQuestionApi(
            productId,
            customerUserId,
            question
        );
        return await handleResult(res, "Failed to post question");
    } catch (err) {
        const error = new Error(err.message || "Error posting question");
        error.status = err.status;
        throw error;
    }
}

export async function postAnswer(
    questionId,
    storeOwnerUserId,
    answer
) {
    try {
        const res = await postAnswerApi(
            questionId,
            storeOwnerUserId,
            answer
        );
        return await handleResult(res, "Failed to post answer");
    } catch (err) {
        const error = new Error(err.message || "Error posting answer");
        error.status = err.status;
        throw error;
    }
}