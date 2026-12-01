import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { UserContext } from "../UserContext";

export default function ProtectedRoute({ children, requireCompleteProfile = false }) {
  const { user } = useContext(UserContext);

  // אם אין משתמש מחובר
  if (!user || !user.id) {
    return <Navigate to="/login" replace />;
  }

  // אם המשתמש מחובר אך לא השלים פרופיל, ורק אם נדרש
  if (requireCompleteProfile && (!user.email || !user.name)) {
    return <Navigate to="/complete-profile" replace />;
  }

  return children;
}
