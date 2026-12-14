
import React, { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";

function ProviderRequests() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedBooking, setSelectedBooking] = useState(null);

  const links = [
    { label: "Overview", path: "/provider-dashboard" },
    { label: "My Business", path: "/provider-dashboard/business" },
    { label: "My Services", path: "/provider-dashboard/services" },
    { label: "Customer Requests", path: "/provider-dashboard/requests" },
    { label: "Reviews & Ratings", path: "/provider-dashboard/reviews" },
    { label: "Subscriptions", path: "/provider-dashboard/subscriptions" },
    { label: "Settings", path: "/provider-dashboard/settings" }
  ];

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("bookings/provider/");

      setBookings(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      );
    } catch (err) {
      console.error("Customer requests error:", err);

      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (err.response?.status === 403) {
        setError("You do not have permission to view these requests.");
      } else if (err.response?.status === 404) {
        setError("Your provider business profile could not be found.");
      } else {
        setError("Unable to load customer requests. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const updateBookingStatus = async (bookingId, newStatus) => {
    const confirmations = {
      accepted: "Accept this customer request?",
      rejected: "Are you sure you want to reject this request?",
      completed: "Mark this booking as completed?"
    };

    if (!window.confirm(confirmations[newStatus])) return;

    try {
      setUpdatingId(bookingId);
      setError("");
      setMessage("");

      await API.patch(
        `bookings/provider/${bookingId}/status/`,
        { status: newStatus }
      );

      const messages = {
        accepted: "Customer request accepted successfully.",
        rejected: "Customer request rejected successfully.",
        completed: "Booking marked as completed."
      };

      setMessage(messages[newStatus]);
      setSelectedBooking(null);

      await fetchBookings();
    } catch (err) {
      console.error("Booking status update error:", err);

      const data = err.response?.data;

      setError(
        data
          ? Object.values(data).flat().join(" ")
          : "Unable to update the request. Please try again."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-KE", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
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

  const counts = useMemo(() => ({
    total: bookings.length,
    pending: bookings.filter(b => b.status === "pending").length,
    accepted: bookings.filter(b => b.status === "accepted").length,
    completed: bookings.filter(b => b.status === "completed").length
  }), [bookings]);

  const filteredBookings = useMemo(() => {
    const term = search.trim().toLowerCase();

    return bookings.filter((booking) => {
      const matchesStatus =
        filter === "all" || booking.status === filter;

      const searchable = [
        booking.consumer_username,
        booking.service_name,
        booking.phone_number,
        booking.county,
        booking.town,
        booking.location
      ].filter(Boolean).join(" ").toLowerCase();

      return matchesStatus && searchable.includes(term);
    });
  }, [bookings, search, filter]);

  const statusClass = (status) => {
    const classes = {
      pending: "warning",
      accepted: "success",
      rejected: "danger",
      completed: "primary",
      cancelled: "secondary"
    };

    return classes[status] || "secondary";
  };

  return (
    <DashboardLayout title="Customer Requests" links={links}>
      <div className="container-fluid py-3">

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h2 className="fw-bold mb-1">Customer Requests</h2>
            <p className="text-muted mb-0">
              Review and manage service requests from your customers.
            </p>
          </div>

          <button
            className="btn btn-dark"
            onClick={fetchBookings}
            disabled={loading}
          >
            <i className="bi bi-arrow-clockwise me-2"></i>
            {loading ? "Refreshing..." : "Refresh Requests"}
          </button>
        </div>

        {message && (
          <div className="alert alert-success alert-dismissible">
            {message}
            <button
              className="btn-close"
              onClick={() => setMessage("")}
              aria-label="Close"
            />
          </div>
        )}

        {error && (
          <div className="alert alert-danger">
            {error}
            <button
              className="btn btn-sm btn-outline-dark ms-3"
              onClick={fetchBookings}
            >
              Try Again
            </button>
          </div>
        )}

        {/* REQUEST STATISTICS */}

        <div className="row g-3 mb-4">
          {[
            { label: "Total Requests", value: counts.total, icon: "bi-inbox", color: "dark" },
            { label: "Pending", value: counts.pending, icon: "bi-clock-history", color: "warning" },
            { label: "Accepted", value: counts.accepted, icon: "bi-check-circle", color: "success" },
            { label: "Completed", value: counts.completed, icon: "bi-check2-all", color: "primary" }
          ].map((stat) => (
            <div className="col-12 col-sm-6 col-xl-3" key={stat.label}>
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body d-flex justify-content-between align-items-center">
                  <div>
                    <p className="text-muted mb-2">{stat.label}</p>
                    <h3 className="fw-bold mb-0">
                      {loading ? "..." : stat.value}
                    </h3>
                  </div>
                  <i className={`bi ${stat.icon} fs-2 text-${stat.color}`}></i>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* SEARCH AND FILTER */}

        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">
            <div className="row g-3">
              <div className="col-12 col-lg-7">
                <label className="form-label fw-semibold">
                  Search requests
                </label>
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="bi bi-search"></i>
                  </span>
                  <input
                    type="search"
                    className="form-control"
                    placeholder="Search customer, service, phone or location..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="col-12 col-lg-5">
                <label className="form-label fw-semibold">
                  Filter by status
                </label>
                <select
                  className="form-select"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="all">All Requests</option>
                  <option value="pending">Pending</option>
                  <option value="accepted">Accepted</option>
                  <option value="rejected">Rejected</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* REQUEST LIST */}

        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold mb-0">Incoming Requests</h4>
          <span className="text-muted small">
            {filteredBookings.length} request(s)
          </span>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-dark"></div>
            <p className="text-muted mt-3">Loading customer requests...</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="card border-0 shadow-sm">
            <div className="card-body text-center py-5">
              <i className="bi bi-inbox fs-1 text-muted"></i>
              <h5 className="mt-3">No requests found</h5>
              <p className="text-muted mb-0">
                No customer requests match your current search or filter.
              </p>
            </div>
          </div>
        ) : (
          <div className="row g-3">
            {filteredBookings.map((booking) => (
              <div className="col-12 col-xl-6" key={booking.id}>
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body">

                    <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                      <div>
                        <h5 className="fw-bold mb-1">
                          {booking.service_name || "Service Request"}
                        </h5>
                        <small className="text-muted">
                          Request #{booking.id}
                        </small>
                      </div>

                      <span className={`badge text-bg-${statusClass(booking.status)}`}>
                        {booking.status}
                      </span>
                    </div>

                    <div className="row g-2 mb-3">
                      <div className="col-12 col-sm-6">
                        <small className="text-muted">Customer</small>
                        <p className="fw-semibold mb-2">
                          {booking.consumer_username || "Not available"}
                        </p>
                      </div>

                      <div className="col-12 col-sm-6">
                        <small className="text-muted">Phone</small>
                        <p className="fw-semibold mb-2">
                          {booking.phone_number || "Not provided"}
                        </p>
                      </div>

                      <div className="col-12 col-sm-6">
                        <small className="text-muted">Appointment date</small>
                        <p className="mb-2">
                          {formatDate(booking.booking_date)}
                        </p>
                      </div>

                      <div className="col-12 col-sm-6">
                        <small className="text-muted">Appointment time</small>
                        <p className="mb-2">
                          {formatTime(booking.booking_time)}
                        </p>
                      </div>

                      <div className="col-12">
                        <small className="text-muted">Location</small>
                        <p className="mb-2">
                          {[booking.location, booking.town, booking.county]
                            .filter(Boolean).join(", ") || "Not specified"}
                        </p>
                      </div>
                    </div>

                    {booking.description && (
                      <p className="text-muted small">
                        {booking.description.length > 130
                          ? `${booking.description.slice(0, 130)}...`
                          : booking.description}
                      </p>
                    )}

                    <div className="d-flex flex-wrap gap-2 mt-3">
                      <button
                        className="btn btn-outline-dark btn-sm"
                        onClick={() => setSelectedBooking(booking)}
                      >
                        View Details
                      </button>

                      {booking.status === "pending" && (
                        <>
                          <button
                            className="btn btn-success btn-sm"
                            disabled={updatingId === booking.id}
                            onClick={() => updateBookingStatus(booking.id, "accepted")}
                          >
                            Accept
                          </button>

                          <button
                            className="btn btn-danger btn-sm"
                            disabled={updatingId === booking.id}
                            onClick={() => updateBookingStatus(booking.id, "rejected")}
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {booking.status === "accepted" && (
                        <button
                          className="btn btn-primary btn-sm"
                          disabled={updatingId === booking.id}
                          onClick={() => updateBookingStatus(booking.id, "completed")}
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>

                    {updatingId === booking.id && (
                      <small className="text-muted d-block mt-2">
                        Updating request...
                      </small>
                    )}

                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* REQUEST DETAILS MODAL */}

        {selectedBooking && (
          <div
            className="modal d-block"
            tabIndex="-1"
            role="dialog"
            style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedBooking(null);
            }}
          >
            <div className="modal-dialog modal-dialog-centered modal-lg">
              <div className="modal-content">
                <div className="modal-header">
                  <div>
                    <h5 className="modal-title fw-bold">Request Details</h5>
                    <small className="text-muted">
                      Booking #{selectedBooking.id}
                    </small>
                  </div>
                  <button
                    className="btn-close"
                    onClick={() => setSelectedBooking(null)}
                    aria-label="Close"
                  />
                </div>

                <div className="modal-body">
                  <h5>{selectedBooking.service_name}</h5>

                  <p>
                    <strong>Customer:</strong>{" "}
                    {selectedBooking.consumer_username || "Not available"}
                  </p>
                  <p>
                    <strong>Phone:</strong>{" "}
                    {selectedBooking.phone_number || "Not provided"}
                  </p>
                  <p>
                    <strong>Date:</strong>{" "}
                    {formatDate(selectedBooking.booking_date)}
                  </p>
                  <p>
                    <strong>Time:</strong>{" "}
                    {formatTime(selectedBooking.booking_time)}
                  </p>
                  <p>
                    <strong>County:</strong>{" "}
                    {selectedBooking.county || "Not specified"}
                  </p>
                  <p>
                    <strong>Town:</strong>{" "}
                    {selectedBooking.town || "Not specified"}
                  </p>
                  <p>
                    <strong>Location:</strong>{" "}
                    {selectedBooking.location || "Not specified"}
                  </p>
                  <p>
                    <strong>Description:</strong>
                  </p>
                  <p className="text-muted">
                    {selectedBooking.description || "No description provided."}
                  </p>
                  <p>
                    <strong>Status:</strong>{" "}
                    {selectedBooking.status}
                  </p>
                </div>

                <div className="modal-footer">
                  <button
                    className="btn btn-secondary"
                    onClick={() => setSelectedBooking(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}

export default ProviderRequests;
