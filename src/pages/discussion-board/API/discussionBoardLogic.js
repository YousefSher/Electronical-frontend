import activateApi from "./adminApi";


export async function requestAcceptance(requestId, isAccepted){
    let response;
    if(isAccepted == true){
        response = await activateApi.acceptStoreOwnerRequest(requestId);
    }else if(isAccepted == false){
        response = await activateApi.rejectStoreOwnerRequest(requestId);
    }
    const data = await response.json();
    if (!response.ok || data.success === false){
        const message =
            data.message ||
            data.errors?.[0]?.message ||
            "Failed to find store owner requestس";
        throw new Error(`${response.status}: ${message}`);
    }
    return data;
}

