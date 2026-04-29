import { useParams } from "react-router-dom";
import "./profile.css";
export async function ActivatePage(){
    const { userId, activationToken } = useParams();
    try {
        const response = await activateApi(userId, activationToken);
    } catch (error) {
        alert("Error activating account:", error);
    }
    return (
        response === true ? (
            <div className="activation-success">
                <h2>Account Activated Successfully!</h2>
                <p>Please log in to access your account.</p>
            </div>
        ) : (
            <div className="activation-failure">
                <h2>Failed to Activate Account</h2>
            </div>
        )
    );
}