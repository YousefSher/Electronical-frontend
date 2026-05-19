import {GetProductPage,GetProductReviews,GetProductQuestions,PostQuestion,PostAnswer} from "./productPageApi";

export async function GetProductPageService(productId){
    try {
        const res = await  GetProductPage(productId);
        const data = await res.json();
        if (!res.ok) {
            const error = new Error(data.message||"Failed to fetch product page");
            error.status = res.status || 500;
            throw error;
        }
    }catch (error) {
        throw { message: error.message || "Error thrown while fetching product page", status: error.status };
    }
}
export async function getProductReviews(params){
    try {
    const res = await  GetProductReviews(buildQuery(params));
    const data = await res.json();
    if (!res.ok) {
            const error = new Error(data.message||"Failed to fetch product reviews");
            error.status = res.status || 500;
            throw error;
        }
    }catch (error) {
        throw { message: error.message || "Error thrown while fetching reviews", status: error.status };
    }
}
export async function getProductQuestions(params){
    try {
    const res = await  GetProductQuestions(buildQuery(params));
    const data = await res.json();
    if (!res.ok) {
            const error = new Error(data.message||"Failed to fetch product questions");
            error.status = res.status || 500;
            throw error;
        }
    }catch (error) {
        throw { message: error.message || "Error thrown while fetching product questions", status: error.status };
    }
}
export async function postQuestion(question){
    try {
    const res = await  PostQuestion(question);//{ ProductId:productId, CustomerUserId:userId,Question:questionText });
    const data = await res.json();
    if (!res.ok) {
            const error = new Error(data.message||"Failed to fetch cart");
            error.status = res.status || 500;
            throw error;
        }
    }catch (error) {
        throw { message: error.message || "Error thrown while posting question", status: error.status };
    }
}

export async function postAnswer(answer){
    try {
    const res = await  PostAnswer(answer);//{ QuestionId:questionId,StoreOwnerUserId:userId, Answer:answerText });
    const data = await res.json();
    if (!res.ok) {
            const error = new Error(data.message||"Failed to post answer");
            error.status = res.status || 500;
            throw error;
        }
    }catch (error) {
        throw { message: error.message || "Error thrown while posting answer", status: error.status };
    }
}
