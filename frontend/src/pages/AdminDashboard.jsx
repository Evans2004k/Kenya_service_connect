
import React, { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";

function AdminDashboard() {

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const links = [
    { label: "Overview", path: "/admin-dashboard" },
    { label: "Manage Users", path: "/admin-dashboard/users" },
    { label: "Service Providers", path: "/admin-dashboard/providers" },
    { label: "Subscriptions", path: "/admin-dashboard/subscriptions" },
    { label: "Settings", path: "/admin-dashboard/settings" }
  ];

  useEffect(() => {

    const fetchDashboardStats = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(
          "accounts/admin/dashboard-stats/"
        );

        setStats(response.data);

      } catch (err) {
        setError(
          err.response?.data?.error ||
          "Unable to load dashboard statistics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();

  }, []);

  const statCards = [
    {
      title: "Total Users",
      value: stats?.total_users,
      description: "Registered accounts"
    },
    {
      title: "Service Providers",
      value: stats?.service_providers,
      description: "Registered businesses"
    },
    {
      title: "Consumers",
      value: stats?.consumers,
      description: "Registered consumers"
    },
    {
      title: "Pending Approvals",
      value: stats?.pending_approvals,
      description: "Providers awaiting verification"
    }
  ];

  return (
    <DashboardLayout
      title="Administrator Dashboard"
      links={links}
    >

      <h2>Welcome, Administrator!</h2>

      <p>
        Manage KenyaConnect users, service providers
        and platform activities from one place.
      </p>

      {loading && (
        <p>Loading dashboard statistics...</p>
      )}

      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      <div className="dashboard-stats">

        {statCards.map((card) => (
          <div className="stat-card" key={card.title}>
            <h3>{card.title}</h3>

            <h2>
              {loading ? "--" : stats ? card.value : "--"}
            </h2>

            <p>{card.description}</p>
          </div>
        ))}

      </div>

      <div className="dashboard-panel">
        <h2>Platform Management</h2>

        <p>
          Manage registered accounts, monitor providers
          and oversee KenyaConnect activities.
        </p>
      </div>

    </DashboardLayout>
  );
}

export default AdminDashboard;
