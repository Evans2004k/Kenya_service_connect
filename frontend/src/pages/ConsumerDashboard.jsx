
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

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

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

  const fetchBookings = async () => {
    try {
      setBookingsLoading(true);
      setBookingError("");

      const response = await API.get("bookings/consumer/");

      setBookings(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      );

    } catch (err) {
      console.error("Booking retrieval error:", err);

      if (err.response?.status === 401) {
        setBookingError("Your session has expired. Please log in again.");
      } else if (err.response?.status === 403) {
        setBookingError("Consumer access is required.");
      } else {
        setBookingError("Unable to load your bookings. Please try again.");
      }

    } finally {
      setBookingsLoading(false);
    }
  };

  const cancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);
      setBookingError("");
      setBookingMessage("");

      await API.patch(
        `bookings/consumer/${bookingId}/cancel/`
      );

      setBookingMessage("Booking cancelled successfully.");

      await fetchBookings();

    } catch (err) {
      console.error("Booking cancellation error:", err);

      const responseData = err.response?.data;

      if (responseData) {
        const message = Object.values(responseData)
          .flat()
          .join(" ");
        setBookingError(message || "Unable to cancel this booking.");
      } else {
        setBookingError("Unable to cancel this booking. Please try again.");
      }

    } finally {
      setCancellingId(null);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchBookings();
  }, []);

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

      {/* Consumer Booking Management */}

      <div className="dashboard-panel my-bookings">

        <div className="bookings-heading">
          <div>
            <h2>My Bookings</h2>
            <p>View and manage your service requests.</p>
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
          <p>Loading your bookings...</p>
        ) : bookings.length === 0 ? (
          <div className="no-bookings">
            <h3>No bookings yet</h3>
            <p>
              You have not submitted any service requests.
              Explore available providers to get started.
            </p>

            <Link to="/service-providers" className="dashboard-action">
              Find a Provider
            </Link>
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

                  <span className={`booking-status status-${booking.status}`}>
                    {booking.status}
                  </span>
                </div>

                <div className="booking-details">

                  <p>
                    <strong>Provider:</strong>{" "}
                    {booking.provider_name || "Not available"}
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
                    <strong>Phone:</strong>{" "}
                    {booking.phone_number}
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

                {booking.status === "pending" && (
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => cancelBooking(booking.id)}
                    disabled={cancellingId === booking.id}
                  >
                    {cancellingId === booking.id
                      ? "Cancelling..."
                      : "Cancel Booking"}
                  </button>
                )}

              </div>

            ))}

          </div>
        )}

      </div>

    </DashboardLayout>
  );
}

export default ConsumerDashboard;
