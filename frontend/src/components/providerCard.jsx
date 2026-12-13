import React from "react";
import { Link } from "react-router-dom";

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

function ProviderCard({ provider }) {
  const averageRating = provider.average_rating ?? provider.rating;
  const totalReviews = provider.total_reviews ?? provider.reviews ?? 0;

  return (
    <div className="provider-card">

      <img
        src={provider.image || PLACEHOLDER}
        alt={provider.name}
        className="provider-image"
        onError={handleImageError}
      />

      <div className="provider-card-content">

        <h3>{provider.name}</h3>

        <p>{provider.category}</p>

        <p>{provider.description}</p>

        {provider.price != null && (
          <p>
            From KSh {Number(provider.price).toLocaleString()}
          </p>
        )}

        <div className="provider-rating">

          {averageRating > 0 ? (
            <p>
              ⭐ {Number(averageRating).toFixed(1)} / 5
              {" "}({totalReviews} reviews)
            </p>
          ) : (
            <p>No reviews yet</p>
          )}

        </div>

        <p>{provider.location}</p>

        <div className="provider-status">

          {provider.mobileService && (
            <span>Mobile service</span>
          )}

          {provider.verified && (
            <span className="verified-badge">
              Verified
            </span>
          )}

        </div>

        <div>

          <Link
            to={`/providers/${provider.id}`}
            className="view-profile-btn"
          >
            View Profile
          </Link>

          {provider.phone && (
            <a
              href={`tel:${provider.phone}`}
              className="call-provider-btn"
            >
              Call {provider.phone}
            </a>
          )}

        </div>

      </div>
    </div>
  );
}

export default ProviderCard;