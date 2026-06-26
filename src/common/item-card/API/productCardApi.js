import { authFetch } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL+"/api/cart";
export function addToCartApi(productId,quantity){
    return authFetch(`${API_URL}/items`, {
        method: "PATCH",
        body: JSON.stringify({ ProductId:productId,Quantity:quantity })
    });
}
