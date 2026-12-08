import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { customer, token } = useAuth();

  if (!token) return <Navigate to="/" replace />;

  if (allowedRoles && !allowedRoles.includes(customer?.role)) {
    return <Navigate to="/my-parcels" replace />;
  }

  return children;
}