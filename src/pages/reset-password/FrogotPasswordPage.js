// ForgotPasswordPage.jsx
import { useState } from "react";
import { Link } from "react-router-dom";
import { requestPasswordReset } from "./API/resetPasswordService";
import "./ResetPasswordPage.style.css";
import Alert from "../../common/alert/Alert.js";
export default function ForgotPasswordPage() {
    const [alert, setAlert] = useState(null);
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setAlert(null);
        setLoading(true);
        try {
            await requestPasswordReset(email);
            setSent(true);
        } catch (err) {
            setAlert({ message: err.message, statusCode: err.status });
        } finally {
            setLoading(false);
        }
    }

    if (sent) {
        return (
            <div className="rp-container">
                <div className="rp-box">
                    <div className="rp-icon success-icon">✓</div>
                    <h2>Check your email</h2>
                    <p className="rp-subtitle">
                        We sent a reset link to <strong>{email}</strong>.
                        Check your inbox and follow the link to reset your password.
                    </p>
                    <Link to="/auth" className="btn-primary rp-btn">Back to Login</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="rp-container">
            <div className="rp-box">
                <h2>Forgot Password?</h2>
                <p className="rp-subtitle">
                    Enter your email and we'll send you a link to reset your password.
                </p>
                {alert && <Alert message={alert.message} statusCode={alert.statusCode} />}
                <form onSubmit={handleSubmit}>
                    <div className="rp-field">
                        <label>Email Address</label>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                            disabled={loading}
                        />
                    </div>
                    <button className="btn-primary rp-btn" type="submit" disabled={loading}>
                        {loading ? "Sending..." : "Send Reset Link"}
                    </button>
                </form>
                <Link to="/login" className="rp-back-link">← Back to Login</Link>
            </div>
        </div>
    );
}