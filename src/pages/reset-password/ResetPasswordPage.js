// ResetPasswordPage.jsx
import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { resetPassword } from "./API/resetPasswordService";
import "./ResetPasswordPage.style.css";
import Alert from "../../common/alert/Alert.js";
export default function ResetPasswordPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [alert, setAlert] = useState(null);
    const userId = searchParams.get("userId");
    const token = searchParams.get("token");

    const [form, setForm] = useState({ newPassword: "", confirmPassword: "" });
    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    // Invalid link — missing params
    if (!userId || !token) {
        return (
            <div className="rp-container">
                <div className="rp-box">
                    <div className="rp-icon error-icon">✕</div>
                    <h2>Invalid Reset Link</h2>
                    <p className="rp-subtitle">This link is invalid or has expired.</p>
                    <button className="btn-primary rp-btn" onClick={() => navigate("/forgot-password")}>
                        Request New Link
                    </button>
                </div>
            </div>
        );
    }

    function handleChange(e) {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setAlert(null);
        setLoading(true);
        try {
            await resetPassword(userId, token, form.newPassword, form.confirmPassword);
            setDone(true);
        } catch (err) {
            alert && setAlert({ message: err.message, statusCode: err.status });
        } finally {
            setLoading(false);
        }
    }

    if (done) {
        return (
            <div className="rp-container">
                <div className="rp-box">
                    <div className="rp-icon success-icon">✓</div>
                    <h2>Password Reset!</h2>
                    <p className="rp-subtitle">Your password has been updated successfully.</p>
                    <button className="btn-primary rp-btn" onClick={() => navigate("/login")}>
                        Go to Login
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="rp-container">
            <div className="rp-box">
                <div className="rp-icon">🔑</div>
                <h2>Set New Password</h2>
                <p className="rp-subtitle">Your new password must be at least 8 characters.</p>
                {alert && <Alert message={alert.message} statusCode={alert.statusCode} />}
                <form onSubmit={handleSubmit}>
                    <div className="rp-field">
                        <label>New Password</label>
                        <div className="rp-input-wrap">
                            <input
                                name="newPassword"
                                type={showNew ? "text" : "password"}
                                placeholder="New password"
                                value={form.newPassword}
                                onChange={handleChange}
                                required
                                disabled={loading}
                            />
                            <button type="button" className="rp-toggle" onClick={() => setShowNew(p => !p)}>
                                {showNew ? "Hide" : "Show"}
                            </button>
                        </div>
                    </div>
                    <div className="rp-field">
                        <label>Confirm Password</label>
                        <div className="rp-input-wrap">
                            <input
                                name="confirmPassword"
                                type={showConfirm ? "text" : "password"}
                                placeholder="Confirm password"
                                value={form.confirmPassword}
                                onChange={handleChange}
                                required
                                disabled={loading}
                            />
                            <button type="button" className="rp-toggle" onClick={() => setShowConfirm(p => !p)}>
                                {showConfirm ? "Hide" : "Show"}
                            </button>
                        </div>
                        {/* Live match indicator */}
                        {form.confirmPassword && (
                            <span className={`rp-match ${form.newPassword === form.confirmPassword ? "match" : "no-match"}`}>
                                {form.newPassword === form.confirmPassword ? "✓ Passwords match" : "✕ Passwords do not match"}
                            </span>
                        )}
                    </div>
                    <button className="btn-primary rp-btn" type="submit" disabled={loading}>
                        {loading ? "Resetting..." : "Reset Password"}
                    </button>
                </form>
            </div>
        </div>
    );
}