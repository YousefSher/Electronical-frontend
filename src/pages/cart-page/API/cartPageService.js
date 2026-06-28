import {getCartApi,updateItemQuantityApi,clearCartApi,checkoutApi} from "./cartPageApi";
import { handleApiResponse } from "../../../setup/api-helpers";
export async function getCart() {
    const res = await getCartApi();
    const data = await handleApiResponse(res, "Failed to get cart");
    return data.value ?? data;
}
export async function updateItemQuantity(productId, quantity) {
    const response = await updateItemQuantityApi(productId, quantity);
    const data = await handleApiResponse(response, "Failed to add to cart");
    return data.value ?? data;
}

export async function clearCart() {
    const res = await clearCartApi();
    const data = await handleApiResponse(res, "Failed clear cart");
    return data.value ?? data;
}

export async function checkout(checkoutRequest) {
    const res = await checkoutApi(checkoutRequest);
    const data = await handleApiResponse(res, "Failed to place order");
    return data.value ?? data;
}