import {IdentifyProductApi} from "./visualIdentifierApi.js";
export async function identifyProduct(image){
    try{
        const result = await IdentifyProductApi(image);
        const data = await result.json();
        if (!result.ok) {
            const error = new Error(data.message||"Failed to fetch cart");
            error.status = result.status || 500;
            throw error;
        }
        const theReturn = {
            type: result.Outcome,
            value: (result.Value.isEmpty()) ? null : result.Value,
            identifiedProducts: result.IdentifiedProducts
        }
        return theReturn;
    }
    catch(error){
        console.error("Error identifying product:", error);
        throw error;
    }
}