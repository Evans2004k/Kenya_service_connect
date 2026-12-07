
import React from "react";
import DashboardLayout from "../components/DashboardLayout";

function AdminDashboard() {

  const links = [
    { label: "Overview", path: "/admin-dashboard" },
    { label: "Manage Users", path: "/admin-dashboard/users" },
    { label: "Service Providers", path: "/admin-dashboard/providers" },
    { label: "Subscriptions", path: "/admin-dashboard/subscriptions" },
    { label: "Settings", path: "/admin-dashboard/settings" }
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

      <div className="dashboard-stats">

        <div className="stat-card">
          <h3>Total Users</h3>
          <h2>--</h2>
          <p>Registered accounts</p>
        </div>

        <div className="stat-card">
          <h3>Service Providers</h3>
          <h2>--</h2>
          <p>Registered businesses</p>
        </div>

        <div className="stat-card">
          <h3>Consumers</h3>
          <h2>--</h2>
          <p>Registered consumers</p>
        </div>

        <div className="stat-card">
          <h3>Pending Approvals</h3>
          <h2>--</h2>
          <p>Providers awaiting verification</p>
        </div>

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
