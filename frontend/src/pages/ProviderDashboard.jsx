
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";

function ProviderDashboard() {

  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Provider dashboard statistics
  const [dashboardStats, setDashboardStats] = useState({
    total_bookings: 0,
    pending_bookings: 0,
    accepted_bookings: 0,
    completed_bookings: 0
  });

  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  // Customer bookings
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingError, setBookingError] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const links = [
    { label: "Overview", path: "/provider-dashboard" },
    { label: "My Business", path: "/provider-dashboard/business" },
    { label: "My Services", path: "/provider-dashboard/services" },
    { label: "Customer Requests", path: "/provider-dashboard/requests" },
    { label: "Reviews & Ratings", path: "/provider-dashboard/reviews" },
    { label: "Subscriptions", path: "/provider-dashboard/subscriptions" },
    { label: "Settings", path: "/provider-dashboard/settings" }
  ];

  // ==========================================
  // FETCH BUSINESS PROFILE
  // ==========================================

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
      } else if (err.response?.status === 403) {
        setError("Provider access is required to view this dashboard.");
      } else if (err.response?.status === 404) {
        setError("Your business profile has not been created or could not be found.");
      } else {
        setError("Unable to load your business profile. Please try again.");
      }

    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // FETCH PROVIDER DASHBOARD STATISTICS
  // ==========================================

  const fetchDashboardStats = async () => {
    try {
      setStatsLoading(true);
      setStatsError("");

      const response = await API.get(
        "accounts/provider/dashboard-stats/"
      );

      setDashboardStats(response.data);

    } catch (err) {
      console.error("Provider dashboard statistics error:", err);

      if (err.response?.status === 401) {
        setStatsError("Your session has expired. Please log in again.");
      } else if (err.response?.status === 403) {
        setStatsError("Provider access is required.");
      } else {
        setStatsError("Unable to load dashboard statistics.");
      }

    } finally {
      setStatsLoading(false);
    }
  };

  // ==========================================
  // FETCH BOOKINGS RECEIVED BY THIS PROVIDER
  // ==========================================

  const fetchBookings = async () => {
    try {
      setBookingsLoading(true);
      setBookingError("");

      const response = await API.get("bookings/provider/");

      setBookings(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      );

    } catch (err) {
      console.error("Provider bookings error:", err);

      if (err.response?.status === 401) {
        setBookingError("Your session has expired. Please log in again.");
      } else if (err.response?.status === 403) {
        setBookingError("Provider access is required to view customer bookings.");
      } else {
        setBookingError("Unable to load customer bookings. Please try again.");
      }

    } finally {
      setBookingsLoading(false);
    }
  };

  // ==========================================
  // UPDATE BOOKING STATUS
  // ==========================================

  const updateBookingStatus = async (bookingId, newStatus) => {

    const actionMessages = {
      accepted: "Are you sure you want to accept this booking?",
      rejected: "Are you sure you want to reject this booking?",
      completed: "Mark this booking as completed?"
    };

    const confirmed = window.confirm(
      actionMessages[newStatus]
    );

    if (!confirmed) return;

    try {
      setUpdatingId(bookingId);
      setBookingError("");
      setBookingMessage("");

      await API.patch(
        `bookings/provider/${bookingId}/status/`,
        { status: newStatus }
      );

      const successMessages = {
        accepted: "Booking accepted successfully.",
        rejected: "Booking rejected successfully.",
        completed: "Booking marked as completed."
      };

      setBookingMessage(successMessages[newStatus]);

      // Refresh bookings and statistics
      await fetchBookings();
      await fetchDashboardStats();

    } catch (err) {
      console.error("Booking status update error:", err);

      const responseData = err.response?.data;

      if (responseData) {
        const message = Object.values(responseData)
          .flat()
          .join(" ");

        setBookingError(
          message || "Unable to update booking status."
        );
      } else {
        setBookingError(
          "Unable to update booking status. Please try again."
        );
      }

    } finally {
      setUpdatingId(null);
    }
  };

  // ==========================================
  // LOAD DASHBOARD INFORMATION
  // ==========================================

  useEffect(() => {
    fetchBusinessProfile();
    fetchBookings();
    fetchDashboardStats();
  }, []);

  // ==========================================
  // FORMAT BOOKING DATE
  // ==========================================

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-KE",
      {
        day: "numeric",
        month: "long",
        year: "numeric"
      }
    );
  };

  // ==========================================
  // FORMAT BOOKING TIME
  // ==========================================

  const formatTime = (time) => {
    if (!time) return "Not specified";

    const [hours, minutes] = time.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes), 0);

    return date.toLocaleTimeString("en-KE", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    });
  };

  // ==========================================
  // DASHBOARD STATISTICS
  // ==========================================

  const stats = [
    {
      title: "Total Bookings",
      value: dashboardStats.total_bookings,
      description: "All customer bookings"
    },
    {
      title: "Pending Requests",
      value: dashboardStats.pending_bookings,
      description: "Bookings awaiting response"
    },
    {
      title: "Accepted Bookings",
      value: dashboardStats.accepted_bookings,
      description: "Bookings accepted"
    },
    {
      title: "Completed Bookings",
      value: dashboardStats.completed_bookings,
      description: "Successfully completed bookings"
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

            <h2>
              {statsLoading ? "..." : stat.value}
            </h2>

            <p>{stat.description}</p>

          </div>

        ))}

      </div>

      {statsError && (
        <div className="alert alert-danger mt-3">
          {statsError}

          <button
            type="button"
            className="btn btn-dark btn-sm ms-2"
            onClick={fetchDashboardStats}
          >
            Retry
          </button>
        </div>
      )}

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

      {/* CUSTOMER BOOKING MANAGEMENT */}

      <div className="dashboard-panel provider-bookings">

        <div className="bookings-heading">

          <div>
            <h2>Customer Bookings</h2>
            <p>Review and manage service requests from customers.</p>
          </div>

          <button
            type="button"
            className="btn btn-dark"
            onClick={fetchBookings}
            disabled={bookingsLoading}
          >
            {bookingsLoading ? "Refreshing..." : "Refresh"}
          </button>

        </div>

        {bookingMessage && (
          <div className="alert alert-success">
            {bookingMessage}
          </div>
        )}

        {bookingError && (
          <div className="alert alert-danger">
            {bookingError}
          </div>
        )}

        {bookingsLoading ? (

          <p>Loading customer bookings...</p>

        ) : bookings.length === 0 ? (

          <div className="no-bookings">
            <h3>No customer bookings yet</h3>
            <p>
              New service requests from customers will appear here.
            </p>
          </div>

        ) : (

          <div className="bookings-list">

            {bookings.map((booking) => (

              <div className="booking-card" key={booking.id}>

                <div className="booking-card-header">

                  <div>
                    <h3>{booking.service_name}</h3>
                    <p>Booking #{booking.id}</p>
                  </div>

                  <span
                    className={`booking-status status-${booking.status}`}
                  >
                    {booking.status}
                  </span>

                </div>

                <div className="booking-details">

                  <p>
                    <strong>Customer:</strong>{" "}
                    {booking.consumer_username || "Not available"}
                  </p>

                  <p>
                    <strong>Phone:</strong>{" "}
                    {booking.phone_number}
                  </p>

                  <p>
                    <strong>Date:</strong>{" "}
                    {formatDate(booking.booking_date)}
                  </p>

                  <p>
                    <strong>Time:</strong>{" "}
                    {formatTime(booking.booking_time)}
                  </p>

                  <p>
                    <strong>County:</strong>{" "}
                    {booking.county}
                  </p>

                  <p>
                    <strong>Town:</strong>{" "}
                    {booking.town}
                  </p>

                  <p>
                    <strong>Location:</strong>{" "}
                    {booking.location}
                  </p>

                  {booking.description && (
                    <p>
                      <strong>Description:</strong>{" "}
                      {booking.description}
                    </p>
                  )}

                </div>

                {/* BOOKING ACTIONS */}

                {booking.status === "pending" && (

                  <div className="booking-actions">

                    <button
                      type="button"
                      className="btn btn-success"
                      onClick={() =>
                        updateBookingStatus(booking.id, "accepted")
                      }
                      disabled={updatingId === booking.id}
                    >
                      {updatingId === booking.id
                        ? "Updating..."
                        : "Accept Booking"}
                    </button>

                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() =>
                        updateBookingStatus(booking.id, "rejected")
                      }
                      disabled={updatingId === booking.id}
                    >
                      {updatingId === booking.id
                        ? "Updating..."
                        : "Reject Booking"}
                    </button>

                  </div>

                )}

                {booking.status === "accepted" && (

                  <button
                    type="button"
                    className="btn btn-dark"
                    onClick={() =>
                      updateBookingStatus(booking.id, "completed")
                    }
                    disabled={updatingId === booking.id}
                  >
                    {updatingId === booking.id
                      ? "Updating..."
                      : "Mark as Completed"}
                  </button>

                )}

              </div>

            ))}

          </div>

        )}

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
