
import React, { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";

function ConsumerReviews() {

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const links = [
    { label: "Overview", path: "/consumer-dashboard" },
    { label: "Explore Services", path: "/services" },
    { label: "Service Providers", path: "/service-providers" },
    { label: "My Reviews", path: "/consumer-dashboard/reviews" },
    { label: "My Profile", path: "/consumer-dashboard/profile" }
  ];

  const fetchReviews = async () => {

    try {

      setLoading(true);
      setError("");

      const response = await API.get("reviews/my-reviews/");

      setReviews(
        Array.isArray(response.data) ? response.data : []
      );

    } catch (err) {

      console.error("Consumer reviews error:", err);

      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (err.response?.status === 403) {
        setError("Consumer access is required to view these reviews.");
      } else {
        setError("Unable to load your reviews. Please try again.");
      }

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const averageRating = reviews.length > 0
    ? (
        reviews.reduce(
          (total, review) => total + Number(review.rating),
          0
        ) / reviews.length
      ).toFixed(1)
    : "0.0";

  return (

    <DashboardLayout
      title="My Reviews"
      links={links}
    >

      <div className="dashboard-welcome">

        <h2>My Customer Reviews</h2>

        <p>
          View the feedback you have submitted
          about service providers on KenyaConnect.
        </p>

      </div>

      {!loading && !error && (

        <div className="dashboard-stats">

          <div className="stat-card">
            <h3>Total Reviews</h3>
            <h2>{reviews.length}</h2>
            <p>Reviews submitted</p>
          </div>

          <div className="stat-card">
            <h3>Average Rating</h3>
            <h2>⭐ {averageRating}/5</h2>
            <p>Your average submitted rating</p>
          </div>

        </div>

      )}

      <div className="dashboard-panel">

        <h2>My Submitted Reviews</h2>

        {loading && (
          <p>Loading your reviews...</p>
        )}

        {!loading && error && (

          <div className="alert alert-danger">

            <p>{error}</p>

            <button
              type="button"
              className="btn btn-dark"
              onClick={fetchReviews}
            >
              Try Again
            </button>

          </div>

        )}

        {!loading && !error && reviews.length === 0 && (

          <div className="text-center p-4">

            <h4>No Reviews Submitted Yet</h4>

            <p>
              You have not reviewed any service providers.
              Explore services and share your experience.
            </p>

          </div>

        )}

        {!loading && !error && reviews.map((review) => (

          <div
            key={review.id}
            className="border rounded p-3 mb-3"
          >

            <h5>
              {review.provider_name || "Service Provider"}
            </h5>

            <p>

              <span style={{ color: "#f4b400" }}>
                {"★".repeat(Number(review.rating))}
                {"☆".repeat(5 - Number(review.rating))}
              </span>

              {" "}

              <strong>{review.rating}/5</strong>

            </p>

            <p>{review.comment}</p>

            <small className="text-muted">

              Submitted on:{" "}
              {review.created_at
                ? new Date(review.created_at).toLocaleDateString("en-KE")
                : "Date unavailable"}

            </small>

          </div>

        ))}

      </div>

    </DashboardLayout>

  );

}

export default ConsumerReviews;
