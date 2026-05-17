import { activateApi } from "./activateApi";
export async function activateApi(userId, activationToken){
    const response = await activateApi(userId, activationToken);
    const data = await response.json();
    if (!response.ok || data.success === false){
        const message =
            data.message ||
            data.errors?.[0]?.message ||
            "Failed to activate account";
        throw new Error(`${response.status}: ${message}`);
    }

    return true;
}