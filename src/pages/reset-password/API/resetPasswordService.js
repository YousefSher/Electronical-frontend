import { requestPasswordResetApi, resetPasswordApi } from "./resetPasswordApi";

export async function requestPasswordReset(email) {
    try{
        if (!email?.trim()) throw new Error("Email is required.", { status: 400 });
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Invalid email format.", { status: 400 });
        return await requestPasswordResetApi(email.trim());
    }catch(err){
        const error = new Error(err.message || "Failed to send reset password request");
        error.status = err.status || 500;
        throw error;
        return;
    }
}

export async function resetPassword(userId, token, newPassword) {
    try{
        if (!userId || !token) throw new Error("Invalid or expired reset link.", { status: 400 });
        if (!newPassword?.trim()) throw new Error("Password is required.", { status: 400 });
        if (newPassword.length < 8) throw new Error("Password must be at least 8 characters.", { status: 400 });
        return await resetPasswordApi(userId, token, newPassword);
    }
    catch(err){
        const error = new Error(err.message || "Failed to reset password");
        error.status = err.status || 500;
        throw error;
        return;
    }
}