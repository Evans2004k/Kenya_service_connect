
import React from 'react';
import { Link } from 'react-router-dom';

function ProviderCTA() {
  return (
    <section className="provider-cta py-5">
      <div className="container">

        <div className="row align-items-center">

          <div className="col-lg-8">

            <h2 className="fw-bold">
              Grow Your Business with Kenya Connect
            </h2>

            <p className="lead mb-0">
              Reach more customers, showcase your services
              and grow your business. Get listed for just
              KSh 300 per month, with no commission on jobs
              you book.
            </p>

          </div>

          <div className="col-lg-4 text-lg-end mt-4 mt-lg-0">

            <Link
             to="/provider/register"
             className="btn btn-dark btn-lg">
             Become a Provider
             <i className="bi bi-arrow-right ms-2"></i>
             </Link>

          </div>

        </div>

      </div>
    </section>
  );
}

export default ProviderCTA;