
import React from "react";
import { Link } from "react-router-dom";

function ProviderCard({ provider }) {
  return (
    <div className="provider-card">

      <img
        src={provider.image}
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

        <p>
          From KSh {provider.price.toLocaleString()}
        </p>

        <p>
          ⭐ {provider.rating} ({provider.reviews} reviews)
        </p>

        <p>
          {provider.location}
        </p>

        <div className="provider-status">
          {provider.mobileService && <span>Mobile service</span>}
          {provider.verified && (
            <span className="verified-badge">Verified</span>
          )}
        </div>

        <div>
          <Link
           to={`/providers/${provider.id}`}
           className="view-profile-btn"
         >
           View Profile
         </Link>

          <a href={`tel:${provider.phone}`} className="call-provider-btn">
            Call {provider.phone}
          </a>

        </div>

      </div>
    </div>
  );
}

export default ProviderCard;
