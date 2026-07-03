import { useSearchParams } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import Alert from "../../common/alert/Alert.js";
import { activate } from "./API/activationService.js";
import { Link } from "react-router-dom";

export function ActivatePage() {
    const [searchParams] = useSearchParams();
    const userId = searchParams.get("userId");
    const token = searchParams.get("token");
    const [alertData, setAlertData] = useState(null);
    const [activated, setActivated] = useState(null);
    const hasActivated = useRef(false);

    useEffect(() => {
        if (hasActivated.current) return;
        hasActivated.current = true;

        const activateAccount = async () => {
            try {
                const response = await activate(userId, token);
                setActivated(response);
            } catch (error) {
                setActivated(false);
                setAlertData({
                    message: error.message || "Error activating account.",
                    statusCode: error.status || 500,
                    id: Date.now()
                });
            }
        };

        activateAccount();
    }, [userId, token]);

    return (
        <>
            {alertData && (
                <Alert
                    key={alertData.id}
                    message={alertData.message}
                    statusCode={alertData.statusCode}
                />
            )}

            {activated === true ? (
                <div className="activation-success">
                    <h2>Account Activated Successfully!</h2>
                    <p>Please log in to access your account.</p>
                    <Link to="/login" className="rp-back-link">← Back to Login</Link>
                </div>
            ) : activated === false ? (
                <div className="activation-failure">
                    <h2>Failed to Activate Account</h2>
                </div>
            ) : (
                <div>Activating account...</div>
            )}
        </>
    );
}