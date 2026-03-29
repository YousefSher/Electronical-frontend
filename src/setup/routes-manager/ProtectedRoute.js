import { Navigate } from "react-router-dom";
import { useAuth } from "./../app-context-manager/AuthContext";

export default function ProtectedRoute({ children, roles }) {
  const { user, accessToken } = useAuth();
  
  if (!accessToken) {
    return <Navigate to="/login" />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" />;
  }
  return children;
}