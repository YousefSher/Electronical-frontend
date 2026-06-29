import { Navigate } from "react-router-dom";
import { useAuth } from "./../app-context-manager/AuthContext";

export default function ProtectedRoute({ children, roles }) {
    const { user, accessToken, loading } = useAuth();
    if (loading) return <div>Loading...</div>;
    if (!accessToken || !user) return <Navigate to="/login" replace />;
    if (roles) {
        const userRoles = Array.isArray(user.role) ? user.role : [user.role];
        const hasAccess = userRoles.some(r => roles.includes(r));
        if (!hasAccess) {
            return (
                <div style={{ padding: "50px", textAlign: "center" }}>
                    <h2>Unauthorized</h2>
                    <p>You do not have permission to view this page. (Role: {userRoles.join(", ")})</p>
                    <button onClick={() => window.location.href = '/login'}>Go to Login</button>
                </div>
            );
        }
    }
    return children;
}