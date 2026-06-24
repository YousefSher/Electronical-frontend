import { activateApi } from "./activateApi";
export async function activate(userId, activationToken){
    const response = await activateApi(userId, activationToken);
    const text = await response.text();
    console.log(text);
    if (!response.ok || response.success === false){
        const message = text || "Failed to activate account";
        throw new Error(`${response.status}: ${message}`);
    }

    return true;
}