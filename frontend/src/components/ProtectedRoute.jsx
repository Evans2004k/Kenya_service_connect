
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getUserProfile } from "../services/authService";

function ProtectedRoute({ allowedRoles, children }) {

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const verifyUser = async () => {

      const token = localStorage.getItem("authToken");

      if (!token) {
        setError(true);
        setLoading(false);
        return;
      }

      try {
        const data = await getUserProfile();
        setProfile(data);
      } catch (err) {
        console.error("Authentication failed:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, []);

  if (loading) {
    return <p>Verifying account...</p>;
  }

  if (error || !profile) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(profile.role)) {

    const dashboardRoutes = {
      admin: "/admin-dashboard",
      provider: "/provider-dashboard",
      consumer: "/consumer-dashboard"
    };

    return (
      <Navigate
        to={dashboardRoutes[profile.role] || "/login"}
        replace
      />
    );
  }

  return children;
}

export default ProtectedRoute;
