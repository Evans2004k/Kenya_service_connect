
import React, { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";

function ProviderReviews() {

  const [business, setBusiness] = useState(null);
  const [reviews, setReviews] = useState([]);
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

  const fetchReviews = async () => {

    try {

      setLoading(true);
      setError("");

      // Get the logged-in provider's business profile
      const businessResponse = await API.get("provider/business/");

      const businessData = businessResponse.data;

      setBusiness(businessData);

      // Get reviews belonging to this provider's business
      const reviewsResponse = await API.get(
        `reviews/business/${businessData.id}/`
      );

      setReviews(
        Array.isArray(reviewsResponse.data)
          ? reviewsResponse.data
          : []
      );

    } catch (err) {

      console.error("Reviews loading error:", err);

      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (err.response?.status === 403) {
        setError("Provider access is required to view these reviews.");
      } else if (err.response?.status === 404) {
        setError("Your business profile or reviews could not be found.");
      } else {
        setError("Unable to load customer reviews. Please try again.");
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
      title="Reviews & Ratings"
      links={links}
    >

      <div className="dashboard-welcome">

        <h2>Customer Reviews</h2>

        <p>
          View feedback and ratings customers have
          given to your business.
        </p>

        {business && (
          <p>
            <strong>Business:</strong> {business.business_name}
          </p>
        )}

      </div>

      {/* REVIEW STATISTICS */}

      {!loading && !error && (

        <div className="dashboard-stats">

          <div className="stat-card">

            <h3>Average Rating</h3>

            <h2>⭐ {averageRating}/5</h2>

            <p>Overall customer rating</p>

          </div>

          <div className="stat-card">

            <h3>Total Reviews</h3>

            <h2>{reviews.length}</h2>

            <p>Customer feedback received</p>

          </div>

        </div>

      )}

      {/* CUSTOMER REVIEWS */}

      <div className="dashboard-panel">

        <h2>Customer Feedback</h2>

        {loading && (
          <p>Loading customer reviews...</p>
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

            <h4>No Reviews Yet</h4>

            <p>
              Your business has not received any
              customer reviews yet.
            </p>

          </div>

        )}

        {!loading && !error && reviews.length > 0 && (

          <div>

            {reviews.map((review) => (

              <div
                key={review.id}
                className="border rounded p-3 mb-3"
              >

                <h5>
                  {review.customer_name || "Customer"}
                </h5>

                <p className="mb-2">

                  <span style={{ color: "#f4b400" }}>
                    {"★".repeat(Number(review.rating))}
                    {"☆".repeat(5 - Number(review.rating))}
                  </span>

                  {" "}

                  <strong>
                    {review.rating}/5
                  </strong>

                </p>

                <p>
                  {review.comment}
                </p>

                <small className="text-muted">

                  {review.created_at
                    ? new Date(review.created_at).toLocaleDateString("en-KE")
                    : "Date unavailable"}

                </small>

              </div>

            ))}

          </div>

        )}

      </div>

    </DashboardLayout>

  );

}

export default ProviderReviews;
