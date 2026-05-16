import {GetProductPage,GetProductReviews,GetProductQuestions,PostQuestion,PostAnswer} from "./productPageApi";
const categories = [
    "Laptops",
    "Smartphones"
];


/*
public string Id { get; set; } = string.Empty;
public string ProductName { get; set; } = string.Empty;
public string Brand { get; set; } = string.Empty;
public string CategoryId { get; set; } = string.Empty;
public string CategoryName { get; set; } = string.Empty;
public decimal Price { get; set; }
public string? ProductImage { get; set; }
public string ProductCondition { get; set; } = string.Empty;
public int Stock { get; set; }
public decimal AverageRating { get; set; }
public int TotalReviews { get; set; }
public DateTime CreatedDate { get; set; }
public string StoreId { get; set; } = string.Empty;
public string StoreName { get; set; } = string.Empty;
*/
export async function GetProductPageService(productId){
    return GetProductPage(productId);
}
export async function getProductReviews(params){
    return GetProductReviews(buildQuery(params));
}

export async function getProductQuestions(params){
    return GetProductQuestions(buildQuery(params));
}

export async function postQuestion(productId, questionText){
    return PostQuestion({ productId, questionText });
}

export async function postAnswer(questionId, answerText){
    return PostAnswer({ questionId, answerText });
}
