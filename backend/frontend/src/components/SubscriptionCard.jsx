
import React from 'react';

function SubscriptionCard() {
  return (
    <div className="subscription-card">

      <h4 className="fw-bold">
        KSh 300 / month
      </h4>

      <hr />

      <ul>
        <li>Unlimited services on one listing</li>
        <li>Verified badge after ID check</li>
        <li>Calls and WhatsApp straight from your profile</li>
        <li>Ratings and reviews from customers</li>
        <li>No commission on any job</li>
      </ul>

      <p className="small text-warning mb-0">
        Affordable visibility for your business.
      </p>

    </div>
  );
}

export default SubscriptionCard;
