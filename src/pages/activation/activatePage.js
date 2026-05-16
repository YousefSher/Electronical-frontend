import { useParams } from "react-router-dom";
import "./profile.css";
import {Alert} from "../../common/alert/Alert.js";
import { activateApi } from "./API/activateService.js";
export async function ActivatePage(){
    const { userId, activationToken } = useParams()
    const {alert, setAlert} = useState(null);
    try {
        const response = await activateApi(userId, activationToken);
    } catch (error) {
        alert && setAlert({ message: "Error activating account:", statusCode: error.status });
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