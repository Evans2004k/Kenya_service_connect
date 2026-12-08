
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";

function ConsumerDashboard() {

  const [stats, setStats] = useState({
    available_providers: 0,
    saved_providers: null,
    my_reviews: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const links = [
    { label: "Overview", path: "/consumer-dashboard" },
    { label: "Explore Services", path: "/services" },
    { label: "Service Providers", path: "/service-providers" },
    { label: "My Reviews", path: "/consumer-dashboard/reviews" },
    { label: "My Profile", path: "/consumer-dashboard/profile" }
  ];

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "accounts/consumer/dashboard-stats/"
      );

      setStats(response.data);

    } catch (err) {
      console.error("Dashboard statistics error:", err);

      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (err.response?.status === 403) {
        setError("Consumer access is required.");
      } else {
        setError("Unable to load dashboard statistics.");
      }

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <DashboardLayout
      title="Consumer Dashboard"
      links={links}
    >

      <h2>Welcome to KenyaConnect!</h2>

      <p>
        Discover trusted professionals and find
        reliable services near you.
      </p>

      {error && (
        <div className="alert alert-danger">
          <p>{error}</p>
          <button
            className="btn btn-dark"
            onClick={fetchStats}
          >
            Try Again
          </button>
        </div>
      )}

      <div className="dashboard-stats">

        <div className="stat-card">
          <h3>Available Providers</h3>

          <h2>
            {loading ? "..." : stats.available_providers}
          </h2>

          <p>Registered professionals to explore</p>
        </div>

        <div className="stat-card">
          <h3>Saved Providers</h3>

          <h2>
            {loading
              ? "..."
              : stats.saved_providers === null
                ? "Coming soon"
                : stats.saved_providers}
          </h2>

          <p>Your favourite professionals</p>
        </div>

        <div className="stat-card">
          <h3>My Reviews</h3>

          <h2>
            {loading ? "..." : stats.my_reviews}
          </h2>

          <p>Reviews submitted</p>
        </div>

      </div>

      <div className="dashboard-panel">

        <h2>Find a Professional</h2>

        <p>
          Browse plumbers, electricians, tutors,
          transport providers and other professionals.
        </p>

        <Link to="/services" className="dashboard-action">
          Explore Services
        </Link>

      </div>

    </DashboardLayout>
  );
}

export default ConsumerDashboard;
