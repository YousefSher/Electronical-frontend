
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
    if(data.Success === false){
        throw new Error(data.Message, data.Errors);
    }else{  
        return data;
    }
}
export async function StoreOwnerApplication(UserId, StoreName, OwnerName, OwnerNationalID, TRN, Specialty, RefundPolicy, Locations) {
    const data = await StoreOwnerApplicationApi({UserId, StoreName, OwnerName, OwnerNationalID, TRN, Specialty, RefundPolicy, Locations});
    if(data.Success === false){
        throw new Error(data.Message);
    }else{  
        return data;
    }
}
export async function forgotPassword(email) {
    const data = await forgotPasswordApi({ email });
    if(data.Success === false){
        throw new Error(data.Message);
    }else{  
        return data;
    }
}
export async function resetPassword(user, NewPassword) {
    const token = user?.jwt; 
    const userId = user?.userId; 
    if (!token) {
        throw new Error("User might not be authenticated.");
    }
    const data = await resetPasswordApi({ userId, NewPassword, token });
    if(data.Success === false){
        throw new Error(data.Message);
    }else{  
        return data;
    }
}
export async function logout() {
    const data = await logoutApi();
    if(data.Success === false){
        throw new Error(data.Message);
    }else{  
        return data;
    }
}
