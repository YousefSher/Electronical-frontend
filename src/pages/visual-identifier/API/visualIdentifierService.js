import {identifyProductApi} from "./visualIdentifierApi.js";
export async function identifyProduct(image){
    try{
        const result = await identifyProductApi(image);
         const data = await res.json();
        if (!result.ok) {
            const error = new Error(data.message||"Failed to fetch cart");
            error.status = result.status || 500;
            throw error;
        }
        return result;
    }
    catch(error){
        console.error("Error identifying product:", error);
        throw error;
    }
}
const mapValues = {
    "NeedsBetterInput": 1,
    "ExactMatch": "Exact Match",
    "SuggestedMatches": "Suggested Matches",
    "Unknown": "Unknown"
}
export async function identifyProduct(image){
    const result = await identifyProductApi(image);
    const theReturn = {
        outcome: mapValues[result.Outcome] || mapValues.Unknown,
        value: (result.Value.isEmpty()) ? null : result.Value,
        identifiedProducts: result.IdentifiedProducts
    }
    return theReturn;
}

/*
NeedsBetterInput(hasvalue) → ExactMatch → SuggestedMatches(value) → Unknown
public class ProductRecognitionResultDto
{
    Outcome
    Value
    IdentifiedProducts

    Name  
    Brand  
    Year  
    Model  
    ConfidenceScore
}
*/