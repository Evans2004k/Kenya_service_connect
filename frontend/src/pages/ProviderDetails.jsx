
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import "../styles/ProviderDetails.css";

const API_URL = "http://127.0.0.1:8000/api/provider/list/";

function ProviderDetails() {

  const { id } = useParams();

  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState("");

  useEffect(() => {

    const controller = new AbortController();

    const fetchProvider = async () => {

      try {

        setLoading(true);
        setError("");

        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load provider information.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid provider data.");
        }

        // Find provider using the database ID
        const business = data.find(
          (item) => String(item.id) === id
        );

        if (!business) {
          throw new Error("Service provider not found.");
        }

        // Convert Django fields into React fields
        const formattedProvider = {
          id: business.id,
          name: business.business_name,
          category: business.category,
          description: business.description,
          phone: business.phone,
          county: business.county,
          town: business.town,

          location: [
            business.location,
            business.town,
            business.county,
          ]
            .filter(Boolean)
            .filter((value, index, array) =>
              array.indexOf(value) === index
            )
            .join(", "),

          image: business.business_image,
          mobileService: business.mobile_service,

          // Not yet provided by the backend
          price: null,
          rating: null,
          reviews: null,
          verified: false,
        };

        setProvider(formattedProvider);

      } catch (err) {

        if (err.name !== "AbortError") {
          console.error("Provider details error:", err);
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

// Fetch active services belonging to this provider
useEffect(() => {

  const controller = new AbortController();

  const fetchServices = async () => {

    try {

      setServicesLoading(true);
      setServicesError("");

      const response = await fetch(
        `http://127.0.0.1:8000/api/services/public/${id}/`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          signal: controller.signal,
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load provider services.");
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Invalid services data.");
      }

      setServices(data);

    } catch (err) {

      if (err.name !== "AbortError") {
        console.error("Provider services error:", err);
        setServicesError(err.message);
      }

    } finally {

      if (!controller.signal.aborted) {
        setServicesLoading(false);
      }

    }

  };

  fetchServices();

  return () => controller.abort();

}, [id]);


  // Format the phone number for WhatsApp
  const getWhatsAppNumber = (phone) => {

    if (!phone) return "";

    let number = phone.replace(/\D/g, "");

    if (number.startsWith("0")) {
      number = "254" + number.substring(1);
    } else if (!number.startsWith("254")) {
      number = "254" + number;
    }

    return number;
  };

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

            <Link
              to="/service-providers"
              className="back-link"
            >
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

                {provider.price != null && (
                  <h3>
                    From KSh {Number(provider.price).toLocaleString()}
                  </h3>
                )}

                {provider.rating != null && (
                  <p>
                    ⭐ {provider.rating}
                    {provider.reviews != null &&
                      ` (${provider.reviews} reviews)`}
                  </p>
                )}

                <p>
                  Location: {provider.location}
                </p>

                <p>
                  County: {provider.county}
                </p>

                <p>
                  Town: {provider.town}
                </p>

                <div className="profile-status">

                  {provider.mobileService && (
                    <span>Mobile Service Available</span>
                  )}

                </div>

                {/* Contact buttons */}

                <div className="profile-actions">

                  {provider.phone && (
                    <a
                      href={`tel:${provider.phone}`}
                      className="call-provider-btn"
                    >
                      Call Provider
                    </a>
                  )}

                  {provider.phone && (
                    <a
                      href={`https://wa.me/${getWhatsAppNumber(provider.phone)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="whatsapp-provider-btn"
                    >
                      WhatsApp Provider
                    </a>
                  )}

                </div>

              </div>

            </div>

{/* PROVIDER SERVICES SECTION */}

<section className="provider-services-section">

  <h2>Services Offered</h2>

  {servicesLoading ? (

    <p>Loading services...</p>

  ) : servicesError ? (

    <p className="provider-error" role="alert">
      {servicesError}
    </p>

  ) : services.length > 0 ? (

    <div className="provider-services-grid">

      {services.map((service) => (

        <article
          className="provider-service-card"
          key={service.id}
        >

          {service.service_image && (
            <img
              src={service.service_image}
              alt={service.name}
              className="provider-service-image"
            />
          )}

          <div className="provider-service-information">

            <h3>{service.name}</h3>

            <p>{service.description}</p>

            <p className="provider-service-price">
              KSh {Number(service.price).toLocaleString()}
            </p>

          </div>

        </article>

      ))}

    </div>

  ) : (

    <p>
      This provider has not listed any active services yet.
    </p>

  )}

</section>


          </div>

        )}

      </main>

      <Footer />
    </>
  );
}

export default ProviderDetails;
