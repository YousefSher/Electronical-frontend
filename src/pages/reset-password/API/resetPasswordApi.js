import { fetchNoAuth } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL+"/api/password";
export function requestPasswordResetApi(email){
    return fetchNoAuth(`${API_URL}/forgot`, {
        method: "POST",
        body: JSON.stringify({ Email:email })
    });
}
export function resetPasswordApi(userId, token, newPassword, confirmPassword){
    return fetchNoAuth(`${API_URL}/reset`, {
        method: "POST",
        body: JSON.stringify({ UserId: userId, Token: token, NewPassword: newPassword })
    });
}
