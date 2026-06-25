
import { loginApi, registerApi, StoreOwnerApplicationApi, forgotPasswordApi, resetPasswordApi, logoutApi } from "./authAPI";
import { jwtDecode } from "jwt-decode";

export async function login(userIdentifier, password) {
    if (!userIdentifier || !password) {
        const error = new Error("Email/Username and password are required.");
        error.status = 400;
        throw error;
    }
    const data = await loginApi(userIdentifier, password);
    if (!data.success) {
        const error = new Error(data.Message + data.Errors?.join(", ") || "Login failed. Please check your credentials and try again.");
        error.status = 401;
        throw error;
    }
    const decoded = jwtDecode(data.jwt);

    return {
        role: decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"],
        userId: decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"],
        email: data.email,
        username: data.username,
        fullName: decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"],
        jwt: data.jwt,
        storeId: data.storeId
    };
}

export async function register(FullName, Email, UserName, Password, AccountType) {
    try {
        if (!FullName || !Email || !UserName || !Password || !AccountType) {
            const error = new Error("All fields are required.");
            error.status = 400;
            throw error;
        }
        const data = await registerApi({ FullName, Email, UserName, Password, AccountType });

        return data;
    } catch (err) {
        const error = new Error(err.message + err.errors?.join(", ") || "register failed. Please check your credentials and try again.");
        console.error("Registration error:", err);
        error.status = error.status || 400;
        throw error;
    }
}
export async function StoreOwnerApplication(UserId, StoreName, OwnerName, OwnerNationalID, TRN, Specialty, RefundPolicy, Locations) {
    if (!UserId || !StoreName || !OwnerName || !OwnerNationalID || !TRN || !Specialty || !RefundPolicy || !Locations) {
        const error = new Error("All fields are required.");
        console.error("All fields are required.");
        error.status = 400;
        throw error;
    }
    const data = await StoreOwnerApplicationApi(UserId, StoreName, OwnerName, OwnerNationalID, TRN, Specialty, RefundPolicy, Locations);
    if (!data.success) {
        console.error("Full error1:", data);
        const error = new Error(data.message + data.errors?.join(", ") || "Form failed.");
        error.status = 400;
        throw error;
    }
    return data;
}
export async function forgotPassword(email) {
    if (!email) {
        const error = new Error("Email is required.");
        error.status = 400;
        throw error;
    }
    const data = await forgotPasswordApi({ email });
    return data;
}
export async function resetPassword(user, NewPassword) {
    if (!user || !NewPassword) {
        const error = new Error("User and new password are required.");
        error.status = 400;
        throw error;
    }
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
