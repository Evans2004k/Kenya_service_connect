
import React from "react";
import { Link } from "react-router-dom";

function ProviderCard({ provider }) {
  const averageRating = provider.average_rating ?? provider.rating;
  const totalReviews = provider.total_reviews ?? provider.reviews ?? 0;

  return (
    <div className="provider-card">

      <img
        src={provider.image || "/images/placeholder.jpg"}
        alt={provider.name}
        className="provider-image"
        onError={(e) => {
          e.currentTarget.src = "/images/placeholder.jpg";
        }}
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
