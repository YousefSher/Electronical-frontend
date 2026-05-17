import {GetCartApi,UpdateItemQuantity,ClearCartApi} from "./cartPageApi";

export async function getCart() {
    try {
        const res = await GetCartApi();
        const data = await res.json();
        if (!res.ok) {
            const error = new Error(data.message||"Failed to fetch cart");
            error.status = res.status || 500;
            throw error;
        }
        return data;
    } catch (error) {
        throw { message: error.message || "Error thrown while fetching cart", status: error.status };
    }
}

export async function updateItemQuantity(productId, quantity) {
    try {
        const res = await UpdateItemQuantity(productId, quantity);
        const data = await res.json();
        if (!res.ok){
            const error = new Error(data.message||"Failed to update item");
            error.status = res.status || 500;
            throw error;
        }
        return data;
    } catch (error) {
        throw { message: error.message || "Error thrown while updating item", status: error.status };
    }
}
/*
update and get
public class CartResponse
    {
        public string CartId { get; set; } = string.Empty;
        public List<CartItemResponse> Items { get; set; } = new();
        public decimal TotalPrice { get; set; }
    }
*/
export async function clearCart() {
    try {
        const res = await ClearCartApi();
        if (!res.ok) {
            const data = await res.json();
            const error = new Error(data.message||"Failed to clear cart");
            error.status = res.status || 500;
            throw error;
        }
        return true;
    } catch (error) {
        throw { message: error.message || "Error thrown while clearing cart", status: error.status };
    }
}