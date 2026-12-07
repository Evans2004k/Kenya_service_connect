
import React from "react";
import DashboardLayout from "../components/DashboardLayout";

function ConsumerDashboard() {

  const links = [
    { label: "Overview", path: "/consumer-dashboard" },
    { label: "Explore Services", path: "/services" },
    { label: "Service Providers", path: "/service-providers" },
    { label: "My Reviews", path: "/consumer-dashboard/reviews" },
    { label: "My Profile", path: "/consumer-dashboard/profile" }
  ];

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

      <div className="dashboard-stats">

        <div className="stat-card">
          <h3>Available Providers</h3>
          <h2>--</h2>
          <p>Professionals to explore</p>
        </div>

        <div className="stat-card">
          <h3>Saved Providers</h3>
          <h2>--</h2>
          <p>Your favourite professionals</p>
        </div>

        <div className="stat-card">
          <h3>My Reviews</h3>
          <h2>--</h2>
          <p>Reviews submitted</p>
        </div>

      </div>

      <div className="dashboard-panel">
        <h2>Find a Professional</h2>

        <p>
          Browse plumbers, electricians, tutors,
          transport providers and other professionals.
        </p>

        <a href="/services" className="dashboard-action">
          Explore Services
        </a>
      </div>

    </DashboardLayout>
  );
}

export default ConsumerDashboard;
