
import { loginApi, registerApi, StoreOwnerApplicationApi, forgotPasswordApi, resetPasswordApi, logoutApi } from "./authAPI";
import { jwtDecode } from "jwt-decode";

export async function login(userIdentifier, password) {

    const data = await loginApi(userIdentifier, password);

    if (!data.Success) {
        throw new Error(data.Message);
    }

    const decoded = jwtDecode(data.JWT);

    return {
        role: decoded.role,
        userId: data.userId,
        email: data.email,
        username: data.username,
        fullName: data.fullName,
        jwt: data.JWT
    };
}

export async function register(FullName,Email,UserName,Password,AccountType) {
    const data = await registerApi({FullName,Email,UserName,Password,AccountType});
    return data;
}
export async function StoreOwnerApplication(UserId, StoreName, OwnerName, OwnerNationalID, TRN, Specialty, RefundPolicy, Locations) {
    const data = await StoreOwnerApplicationApi({UserId, StoreName, OwnerName, OwnerNationalID, TRN, Specialty, RefundPolicy, Locations});
    return data;
}
export async function forgotPassword(email) {
    const data = await forgotPasswordApi({ email });
    return data;
}
export async function resetPassword(user, NewPassword) {
    const token = user?.jwt; 
    const userId = user?.userId; 
    if (!token) {
        const error = new Error("User might not be authenticated.");
        error.status = 401;
        throw error;
    }
    const data = await resetPasswordApi({ userId, NewPassword, token });
    return data;
}
export async function logout() {
    const data = await logoutApi(); 
    return data;
}
