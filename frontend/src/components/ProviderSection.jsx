import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

// API base URL (ends with /api, no trailing slash).
// Set VITE_API_BASE_URL on Render, e.g. https://your-backend.onrender.com/api/
const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/"
).replace(/\/+$/, "");

// Server root without /api, used for uploaded images
const SERVER_URL = API_BASE.replace(/\/api$/, "");

// Inline placeholder: built into the code, so it can never fail to load
const PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><rect width='100%' height='100%' fill='#e9ecef'/></svg>"
  );

// Swap to the placeholder once only, so a failing image can't loop
const handleImageError = (e) => {
  if (e.currentTarget.dataset.fallback) return;
  e.currentTarget.dataset.fallback = "true";
  e.currentTarget.src = PLACEHOLDER;
};

// Build a usable image URL whether the backend returns a full URL or a relative path
const getImageUrl = (path) => {
  if (!path) return PLACEHOLDER;

  return path.startsWith("http")
    ? path
    : `${SERVER_URL}${path.startsWith("/") ? "" : "/"}${path}`;
};

function ProviderSection() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch registered providers from Django
  useEffect(() => {
    const controller = new AbortController();

    const fetchProviders = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_BASE}/provider/list/`,
          {
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error("Failed to retrieve service providers.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid provider data received.");
        }

        // Sort providers by registration date (newest first)
        const sortedProviders = [...data].sort(
          (a, b) =>
            new Date(b.created_at) - new Date(a.created_at)
        );

        setProviders(sortedProviders);

      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProviders();

    return () => controller.abort();
  }, []);

  // Loading state
  if (loading) {
    return (
      <section className="py-5 bg-light" id="providers">
        <div className="container text-center">
          <p>Loading featured service providers...</p>
        </div>
      </section>
    );
  }

  // Error state
  if (error) {
    return (
      <section className="py-5 bg-light" id="providers">
        <div className="container text-center">
          <p className="text-danger">{error}</p>
        </div>
      </section>
    );
  }

  // Empty state
  if (providers.length === 0) {
    return (
      <section className="py-5 bg-light" id="providers">
        <div className="container text-center">
          <h2>Featured Service Providers</h2>
          <p>No service providers available yet.</p>

          <Link
            to="/service-providers"
            className="btn btn-outline-dark"
          >
            Explore Providers
          </Link>
        </div>
      </section>
    );
  }

  // Display a maximum of four providers
  const featuredProviders = providers.slice(0, 4);

  return (
    <section className="py-5 bg-light" id="providers">
      <div className="container">

        {/* Section heading */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold">
              Featured Service Providers
            </h2>

            <p className="text-muted">
              Discover professionals near you.
            </p>
          </div>

          <Link
            to="/service-providers"
            className="btn btn-outline-dark"
          >
            View All
          </Link>
        </div>

        {/* Provider cards */}
        <div className="row g-4">

          {featuredProviders.map((provider) => {

            const location = [
              provider.location,
              provider.town,
              provider.county,
            ]
              .filter(Boolean)
              .join(", ");

            return (
              <div
                className="col-md-6 col-lg-3"
                key={provider.id}
              >

                <div className="card h-100 shadow-sm">

                  {/* Provider image */}
                  <img
                    src={getImageUrl(provider.business_image)}
                    className="card-img-top provider-image"
                    alt={provider.business_name}
                    onError={handleImageError}
                  />

                  <div className="card-body">

                    {/* Business name */}
                    <h5 className="card-title fw-bold">
                      {provider.business_name}
                    </h5>

                    {/* Business category */}
                    <p className="text-muted mb-2">
                      {provider.category}
                    </p>

                    {/* Customer ratings and reviews */}
                    <div>
                      {provider.total_reviews > 0 ? (
                        <p className="mb-2">
                          <span style={{ color: "#f4b400" }}>
                            ★
                          </span>

                          {" "}

                          <strong>
                            {Number(provider.average_rating).toFixed(1)}
                          </strong>

                          {" "}

                          ({provider.total_reviews}{" "}
                          {provider.total_reviews === 1
                            ? "review"
                            : "reviews"})
                        </p>
                      ) : (
                        <p className="text-muted small">
                          No reviews yet
                        </p>
                      )}
                    </div>

                    {/* Business location */}
                    <p className="text-muted">
                      <i className="bi bi-geo-alt"></i>
                      {" "}{location || "Location not specified"}
                    </p>

                    {/* Mobile service status */}
                    {provider.mobile_service && (
                      <span className="badge bg-success mb-3">
                        Mobile Service Available
                      </span>
                    )}

                    {/* Contact information */}
                    <p className="small text-muted">
                      Contact: {provider.phone}
                    </p>

                    {/* Provider actions */}
                    <div className="d-grid gap-2">

                      <Link
                        to={`/providers/${provider.id}`}
                        className="btn btn-dark"
                      >
                        View Profile
                      </Link>

                      <a
                        href={`tel:${provider.phone}`}
                        className="btn btn-success"
                      >
                        <i className="bi bi-telephone"></i>
                        {" "}Call Provider
                      </a>

                    </div>

                  </div>
                </div>

              </div>
            );
          })}

        </div>
      </div>
    </section>
  );
}

export default ProviderSection;