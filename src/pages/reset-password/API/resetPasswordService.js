import { requestPasswordResetApi, resetPasswordApi } from "./resetPasswordApi";

export async function requestPasswordReset(email) {
    if (!email?.trim()) throw new Error("Email is required.", { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Invalid email format.", { status: 400 });
    return await requestPasswordResetApi(email.trim());
}

export async function resetPassword(userId, token, newPassword, confirmPassword) {
    if (!userId || !token) throw new Error("Invalid or expired reset link.", { status: 400 });
    if (!newPassword?.trim()) throw new Error("Password is required.", { status: 400 });
    if (newPassword.length < 8) throw new Error("Password must be at least 8 characters.", { status: 400 });
    if (newPassword !== confirmPassword) throw new Error("Passwords do not match.", { status: 400 });
    return await resetPasswordApi(userId, token, newPassword);
}