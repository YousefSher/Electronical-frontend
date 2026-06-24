import { fetchNoAuth } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL+"/api/auth/password";
export function requestPasswordResetApi(email){
    return fetchNoAuth(`${API_URL}/forgot`, {
        method: "POST",
        body: JSON.stringify({ email })
    });
}
export function resetPasswordApi(userId, token, newPassword){
    return fetchNoAuth(`${API_URL}/reset`, {
        method: "POST",
        body: JSON.stringify({ UserId: userId, Token: token, NewPassword: newPassword })
    });
}
