import {getCartApi,updateItemQuantityApi,clearCartApi} from "./cartPageApi";
import { handleResult } from "../../../setup/fetch";
export async function getCart() {
    const res = await getCartApi();
    return await handleResult(res, "Failed to get cart");
}
export async function updateItemQuantity(productId, quantity) {
    const response = await updateItemQuantityApi(productId, quantity);
    return await handleResult(response, "Failed to add to cart");
}

export async function clearCart() {
    const res = await clearCartApi();
    return await handleResult(res, "Failed clear cart");
}