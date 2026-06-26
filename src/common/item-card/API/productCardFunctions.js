import { addToCartApi } from "./productCardApi";
import { handleResult } from "../../../setup/fetch";

export async function addToCart(productId, quantity) {
    const response = await addToCartApi(productId, quantity);
    return await handleResult(response, "Failed to add to cart");
}