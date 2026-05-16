import { Navigate } from "react-router-dom";
import { useAuth } from "./../app-context-manager/AuthContext";

export default function ProtectedRoute({ children, roles }) {
    const { user, accessToken, loading } = useAuth();
    if (loading) return <div>Loading...</div>;
    if (!accessToken || !user) return <Navigate to="/login" replace />;
    if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
    return children;
}