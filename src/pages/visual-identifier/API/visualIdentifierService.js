import { IdentifyProductApi } from "./visualIdentifierApi.js";

export async function identifyProduct(image) {
    try {
        const result = await IdentifyProductApi(image);
        const data = await result.json();

        if (!result.ok) {
            const error = new Error(data.message || "Failed to identify product");
            error.status = result.status || 500;
            throw error;
        }
        const theReturn = {
            outcome: data.outcome || data.Outcome,
            value: data.value || data.Value || null,
            identifiedProducts: data.identifiedProducts || data.IdentifiedProducts || []
        };

        return theReturn;

    } catch (error) {
        console.error("Error identifying product:", error);
        throw error;
    }
}