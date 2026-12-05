
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import "../styles/ProviderDetails.css";

function ProviderDetails() {

  // Get provider ID from the URL
  const { id } = useParams();

  // Component states
  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch provider information
  useEffect(() => {

    const controller = new AbortController();

    const fetchProvider = async () => {

      try {

        setLoading(true);
        setError("");

        const response = await fetch("/data/providers.json", {
          signal: controller.signal
        });

        if (!response.ok) {
          throw new Error("Unable to load provider information.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid provider data.");
        }

        // Find provider using the URL ID
        const selectedProvider = data.find(
          (item) => String(item.id) === id
        );

        if (!selectedProvider) {
          throw new Error("Service provider not found.");
        }

        setProvider(selectedProvider);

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

    fetchProvider();

    return () => controller.abort();

  }, [id]);

  return (
    <>
      <Navbar />

      <main className="provider-details-page">

        {loading ? (

          <p className="loading-message">
            Loading provider profile...
          </p>

        ) : error ? (

          <div className="provider-error">
            <h2>{error}</h2>

            <Link to="/service-providers">
              Return to Service Providers
            </Link>
          </div>

        ) : (

          <div className="provider-profile-container">

            <Link to="/service-providers" className="back-link">
              ← Back to Service Providers
            </Link>

            <div className="provider-profile">

              {/* Provider image */}
              <div className="profile-image-container">

                <img
                  src={provider.image || "/images/placeholder.jpg"}
                  alt={provider.name}
                  className="profile-image"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/images/placeholder.jpg";
                  }}
                />

              </div>

              {/* Provider information */}
              <div className="profile-information">

                <h1>{provider.name}</h1>

                <p className="profile-category">
                  {provider.category}
                </p>

                <p className="profile-description">
                  {provider.description}
                </p>

                <h3>
                  From KSh {Number(provider.price).toLocaleString()}
                </h3>

                <p>
                  ⭐ {provider.rating} ({provider.reviews} reviews)
                </p>

                <p>
                  📍 {provider.location}
                </p>

                <p>
                  County: {provider.county}
                </p>

                <div className="profile-status">

                  {provider.mobileService && (
                    <span>Mobile Service Available</span>
                  )}

                  {provider.verified && (
                    <span className="verified-badge">
                      Verified Provider
                    </span>
                  )}

                  {provider.available && (
                    <span>Available</span>
                  )}

                </div>

                {/* Contact buttons */}
                <div className="profile-actions">

                  <a
                    href={`tel:${provider.phone}`}
                    className="call-provider-btn"
                  >
                    Call Provider
                  </a>

                  <a
                    href={`https://wa.me/254${provider.phone.replace(/^0/, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="whatsapp-provider-btn"
                  >
                    WhatsApp Provider
                  </a>

                </div>

              </div>

            </div>

          </div>

        )}

      </main>

      <Footer />
    </>
  );
}

export default ProviderDetails;
