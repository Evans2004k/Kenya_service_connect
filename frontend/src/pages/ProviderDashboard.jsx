
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";

function ProviderDashboard() {

  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const links = [
    { label: "Overview", path: "/provider-dashboard" },
    { label: "My Business", path: "/provider-dashboard/business" },
    { label: "My Services", path: "/provider-dashboard/services" },
    { label: "Customer Requests", path: "/provider-dashboard/requests" },
    { label: "Reviews & Ratings", path: "/provider-dashboard/reviews" },
    { label: "Subscriptions", path: "/provider-dashboard/subscriptions" },
    { label: "Settings", path: "/provider-dashboard/settings" }
  ];

  // Fetch the logged-in provider's business profile
  const fetchBusinessProfile = async () => {

    try {

      setLoading(true);
      setError("");

      const response = await API.get("provider/business/");

      setBusiness(response.data);

    } catch (err) {

      console.error("Business profile error:", err);

      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } 
      else if (err.response?.status === 403) {
        setError("Provider access is required to view this dashboard.");
      } 
      else if (err.response?.status === 404) {
        setError("Your business profile has not been created or could not be found.");
      } 
      else {
        setError("Unable to load your business profile. Please try again.");
      }

    } finally {

      setLoading(false);

    }
  };

  // Load business information when the dashboard opens
  useEffect(() => {
    fetchBusinessProfile();
  }, []);

  const stats = [
    {
      title: "My Services",
      value: "--",
      description: "Published services"
    },
    {
      title: "Profile Views",
      value: "--",
      description: "Business profile visits"
    },
    {
      title: "Customer Requests",
      value: "--",
      description: "Total customer enquiries"
    },
    {
      title: "Average Rating",
      value: "--",
      description: "Customer reviews"
    }
  ];

  return (
    <DashboardLayout
      title="Provider Dashboard"
      links={links}
    >

      {/* WELCOME SECTION */}

      <div className="dashboard-welcome">

        <h2>
          Welcome, {business?.business_name || "Service Provider"}!
        </h2>

        <p>
          Manage your business, showcase your services
          and connect with potential customers across Kenya.
        </p>

      </div>

      {/* BUSINESS STATISTICS */}

      <div className="dashboard-stats">

        {stats.map((stat) => (

          <div className="stat-card" key={stat.title}>

            <h3>{stat.title}</h3>

            <h2>{stat.value}</h2>

            <p>{stat.description}</p>

          </div>

        ))}

      </div>

      {/* BUSINESS PROFILE OVERVIEW */}

      <div className="dashboard-panel">

        <h2>My Business Profile</h2>

        {loading && (
          <p>Loading your business information...</p>
        )}

        {!loading && error && (

          <div className="alert alert-danger">

            <p>{error}</p>

            <button
              type="button"
              className="btn btn-dark btn-sm"
              onClick={fetchBusinessProfile}
            >
              Try Again
            </button>

          </div>

        )}

        {!loading && business && (

          <div>

            <h3>{business.business_name}</h3>

            <p>
              <strong>Category:</strong>{" "}
              {business.category}
            </p>

            <p>
              <strong>Phone:</strong>{" "}
              {business.phone}
            </p>

            <p>
              <strong>County:</strong>{" "}
              {business.county}
            </p>

            <p>
              <strong>Town:</strong>{" "}
              {business.town}
            </p>

            {business.location && (
              <p>
                <strong>Specific Location:</strong>{" "}
                {business.location}
              </p>
            )}

            <p>
              <strong>Mobile Services:</strong>{" "}
              {business.mobile_service ? "Yes" : "No"}
            </p>

            <div className="mt-3">

              <strong>Business Description:</strong>

              <p>{business.description}</p>

            </div>

            <Link
              to="/provider-dashboard/business"
              className="btn btn-dark"
            >
              Manage Business Profile
            </Link>

          </div>

        )}

      </div>

      {/* BUSINESS MANAGEMENT */}

      <div className="dashboard-panel">

        <h2>Business Management</h2>

        <p>
          Keep your business information updated and
          manage the services you offer to customers.
        </p>

        <div className="dashboard-actions">

          <Link to="/provider-dashboard/business">
            Manage Business Profile
          </Link>

          <Link to="/provider-dashboard/services">
            Manage My Services
          </Link>

        </div>

      </div>

      {/* CUSTOMER MANAGEMENT */}

      <div className="dashboard-panel">

        <h2>Customer Management</h2>

        <p>
          Monitor customer enquiries, respond to requests
          and maintain a good relationship with your customers.
        </p>

        <div className="dashboard-actions">

          <Link to="/provider-dashboard/requests">
            View Customer Requests
          </Link>

          <Link to="/provider-dashboard/reviews">
            View Reviews
          </Link>

        </div>

      </div>

      {/* SUBSCRIPTION */}

      <div className="dashboard-panel">

        <h2>Provider Subscription</h2>

        <p>
          KenyaConnect providers pay KSh 300 per month
          to maintain their business listings on the platform.
        </p>

        <p>
          <strong>Monthly Subscription: KSh 300</strong>
        </p>

        <Link to="/provider-dashboard/subscriptions">
          Manage Subscription
        </Link>

      </div>

    </DashboardLayout>
  );
}

export default ProviderDashboard;
