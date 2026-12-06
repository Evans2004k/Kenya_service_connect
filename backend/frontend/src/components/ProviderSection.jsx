
import React, { useEffect, useState } from 'react';
import { Link } from "react-router-dom";

function ProviderSection() {

  // 1. Store providers and request status
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 2. Fetch providers from the JSON file
  useEffect(() => {
    const controller = new AbortController();

    const fetchProviders = async () => {

      try {

        setLoading(true);
        setError('');

        // Send request to the JSON file
        const response = await fetch('/data/providers.json', {
          signal: controller.signal,
        });

        // Check whether the request was successful
        if (!response.ok) {
          throw new Error('Failed to retrieve providers.');
        }

        // Convert response into JavaScript data
        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error('Provider data must be a JSON array.');
        }

        // Store retrieved providers
        setProviders(data);

      } catch (err) {

        if (err.name !== 'AbortError') {
          setError(err.message);
        }

      } finally {

        // Stop loading regardless of success or failure
        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }
    };

    fetchProviders();

    return () => controller.abort();

  }, []);

  // 3. Display loading message
  if (loading) {
    return (
      <section className="py-5 bg-light" id="providers">
        <div className="container text-center">
          <p>Loading service providers...</p>
        </div>
      </section>
    );
  }

  // 4. Display error message
  if (error) {
    return (
      <section className="py-5 bg-light" id="providers">
        <div className="container text-center">
          <p className="text-danger">{error}</p>
        </div>
      </section>
    );
  }

  // 5. Display message if no providers exist
  if (providers.length === 0) {
    return (
      <section className="py-5 bg-light" id="providers">
        <div className="container text-center">
          <p>No service providers available.</p>
        </div>
      </section>
    );
  }

  // 6. Render dynamic provider cards
  return (
    <section className="py-5 bg-light" id="providers">
      <div className="container">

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

        <div className="row g-4">

          {providers.map((provider) => (

            <div
              className="col-md-6 col-lg-3"
              key={provider.id}
            >

              <div className="card h-100 shadow-sm">

                <img
                  src={provider.image}
                  className="card-img-top provider-image"
                  alt={provider.name}
                />

                <div className="card-body">

                  <div className="d-flex justify-content-between align-items-start">
                    <h5 className="card-title fw-bold">
                      {provider.name}
                    </h5>

                    {provider.verified && (
                      <span className="badge bg-success">
                        Verified
                      </span>
                    )}
                  </div>

                  <p className="text-muted mb-2">
                    {provider.category}
                  </p>

                  <p className="fw-bold">
                    From KSh {Number(provider.price).toLocaleString()}
                  </p>

                  <p>
                    <i className="bi bi-star-fill text-warning"></i>
                    {' '}{provider.rating} ({provider.reviews} reviews)
                  </p>

                  <p className="text-muted">
                    <i className="bi bi-geo-alt"></i>
                    {' '}{provider.location}
                  </p>

                  {provider.mobileService && (
                    <span className="badge bg-success mb-3">
                      Mobile Service Available
                    </span>
                  )}

                  {!provider.available && (
                    <span className="badge bg-secondary mb-3">
                      Currently Unavailable
                    </span>
                  )}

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
                      {' '}Call Provider
                    </a>

                  </div>

                </div>
              </div>

            </div>

          ))}

        </div>
      </div>
    </section>
  );
}

export default ProviderSection;
