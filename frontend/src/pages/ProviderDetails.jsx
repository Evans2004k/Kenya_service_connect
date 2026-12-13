import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import API from "../services/api";
import { getUserProfile } from "../services/authService";

import "../styles/ProviderDetails.css";

// API base URL (ends with /api, no trailing slash)
const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/"
).replace(/\/+$/, "");

const API_URL = `${API_BASE}/provider/list/`;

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

function ProviderDetails() {
  const { id } = useParams();

  // Prevent duplicate profile-view requests during one page visit
  const trackedProfileIds = useRef(new Set());

  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState("");

  // Authenticated user
  const [user, setUser] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);

  // Provider reviews
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState("");

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewSubmitError, setReviewSubmitError] = useState("");

  // Prevent a consumer from reviewing the same provider twice
  const [hasReviewed, setHasReviewed] = useState(false);
  const [reviewEligibilityLoading, setReviewEligibilityLoading] =
    useState(false);

  // Booking form
  const [serviceName, setServiceName] = useState("");
  const [description, setDescription] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [county, setCounty] = useState("");
  const [town, setTown] = useState("");
  const [location, setLocation] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");

  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingError, setBookingError] = useState("");

  // Fetch provider information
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

        const business = data.find(
          (item) => String(item.id) === String(id)
        );

        if (!business) {
          throw new Error("Service provider not found.");
        }

        // Record this provider profile visit once per page visit
        if (!trackedProfileIds.current.has(business.id)) {
          trackedProfileIds.current.add(business.id);

          API.post(`provider/profile/${business.id}/view/`)
            .then((response) => {
              console.log(
                "Profile view recorded:",
                response.data.profile_views
              );
            })
            .catch((err) => {
              console.error(
                "Unable to record profile view:",
                err.response?.data || err.message
              );
            });
        }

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

  // Fetch provider services
  useEffect(() => {
    const controller = new AbortController();

    const fetchServices = async () => {
      try {
        setServicesLoading(true);
        setServicesError("");

        const response = await fetch(
          `${API_BASE}/services/public/${id}/`,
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

  // Fetch provider reviews
  useEffect(() => {
    let isMounted = true;

    const fetchReviews = async () => {
      try {
        setReviewsLoading(true);
        setReviewsError("");

        const response = await API.get(
          `reviews/business/${id}/`
        );

        if (isMounted) {
          setReviews(
            Array.isArray(response.data) ? response.data : []
          );
        }

      } catch (err) {
        console.error(
          "Unable to fetch provider reviews:",
          err.response?.data || err.message
        );

        if (isMounted) {
          setReviewsError(
            "Unable to load provider reviews."
          );
        }

      } finally {
        if (isMounted) {
          setReviewsLoading(false);
        }
      }
    };

    fetchReviews();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Fetch authenticated user profile
  useEffect(() => {
    let isMounted = true;

    const fetchUserProfile = async () => {
      try {
        const profile = await getUserProfile();

        if (isMounted) {
          setUser(profile);

          setPhoneNumber(profile.phone || "");
          setCounty(profile.county || "");
          setTown(profile.town || "");
        }
      } catch (err) {
        if (isMounted) {
          setUser(null);
        }

        console.log("No authenticated user profile found.");
      } finally {
        if (isMounted) {
          setProfileLoading(false);
        }
      }
    };

    fetchUserProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  // Check whether the logged-in consumer has already reviewed this provider
  useEffect(() => {
    let isMounted = true;

    const checkExistingReview = async () => {
      if (!user || user.role !== "consumer") {
        setHasReviewed(false);
        setReviewEligibilityLoading(false);
        return;
      }

      try {
        setReviewEligibilityLoading(true);

        const response = await API.get("reviews/my-reviews/");

        const myReviews = Array.isArray(response.data)
          ? response.data
          : [];

        const existingReview = myReviews.some(
          (review) => String(review.provider) === String(id)
        );

        if (isMounted) {
          setHasReviewed(existingReview);
        }

      } catch (err) {
        console.error(
          "Unable to check existing reviews:",
          err.response?.data || err.message
        );

      } finally {
        if (isMounted) {
          setReviewEligibilityLoading(false);
        }
      }
    };

    checkExistingReview();

    return () => {
      isMounted = false;
    };
  }, [user, id]);

  // Automatically select the first available service
  useEffect(() => {
    if (services.length > 0 && !serviceName) {
      setServiceName(services[0].name);
    }
  }, [services, serviceName]);

  // Format phone number for WhatsApp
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

  // Get today's date for the minimum booking date
  const today = new Date();

  const minimumDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  // Submit provider review
  const handleReviewSubmit = async (e) => {
    e.preventDefault();

    setReviewMessage("");
    setReviewSubmitError("");

    if (!user || user.role !== "consumer") {
      setReviewSubmitError(
        "Only consumer accounts can submit reviews."
      );
      return;
    }

    if (hasReviewed) {
      setReviewSubmitError(
        "You have already reviewed this provider."
      );
      return;
    }

    if (!reviewComment.trim()) {
      setReviewSubmitError(
        "Please enter a comment for your review."
      );
      return;
    }

    setReviewSubmitting(true);

    try {
      const response = await API.post(
        `reviews/business/${id}/`,
        {
          rating: reviewRating,
          comment: reviewComment.trim(),
        }
      );

      setReviews((previousReviews) => [
        response.data,
        ...previousReviews,
      ]);

      setReviewRating(5);
      setReviewComment("");

      // Hide the review form immediately after successful submission
      setHasReviewed(true);

      setReviewMessage(
        "Your review has been submitted successfully."
      );

    } catch (err) {
      console.error(
        "Review submission error:",
        err.response?.data || err.message
      );

      const errors = err.response?.data;

      let message = "Unable to submit your review. Please try again.";

      if (errors) {
        if (typeof errors.error === "string") {
          message = errors.error;
        } else if (typeof errors.detail === "string") {
          message = errors.detail;
        } else {
          const firstError = Object.values(errors)
            .flat()
            .find((item) => typeof item === "string");

          if (firstError) {
            message = firstError;
          }
        }
      }

      setReviewSubmitError(message);

      // If the backend reports a duplicate, hide the form
      if (
        message.toLowerCase().includes("already reviewed")
      ) {
        setHasReviewed(true);
      }

    } finally {
      setReviewSubmitting(false);
    }
  };

  // Submit booking
  const handleBookingSubmit = async (e) => {
    e.preventDefault();

    setBookingMessage("");
    setBookingError("");
    setBookingLoading(true);

    try {
      const bookingData = {
        provider: provider.id,
        service_name: serviceName,
        description,
        phone_number: phoneNumber,
        county,
        town,
        location,
        booking_date: bookingDate,
        booking_time: bookingTime,
      };

      const response = await API.post(
        "bookings/consumer/",
        bookingData
      );

      setBookingMessage(
        `Booking submitted successfully! Your booking ID is ${response.data.booking.id}.`
      );

      // Clear booking-specific fields
      setDescription("");
      setLocation("");
      setBookingDate("");
      setBookingTime("");

    } catch (err) {
      console.error("Booking submission error:", err);

      const errors = err.response?.data;

      if (errors && typeof errors === "object") {
        const firstError = Object.values(errors)
          .flat()
          .find((message) => typeof message === "string");

        setBookingError(
          firstError || "Unable to submit your booking."
        );
      } else {
        setBookingError(
          "Unable to submit your booking. Please try again."
        );
      }
    } finally {
      setBookingLoading(false);
    }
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

              <div className="profile-image-container">
                <img
                  src={getImageUrl(provider.image)}
                  alt={provider.name}
                  className="profile-image"
                  onError={handleImageError}
                />
              </div>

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

                <p>Location: {provider.location}</p>
                <p>County: {provider.county}</p>
                <p>Town: {provider.town}</p>

                <div className="profile-status">
                  {provider.mobileService && (
                    <span>Mobile Service Available</span>
                  )}
                </div>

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
                          src={getImageUrl(service.service_image)}
                          alt={service.name}
                          className="provider-service-image"
                          onError={handleImageError}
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

            {/* PROVIDER REVIEWS SECTION */}

            <section className="provider-reviews-section">

              <h2>Customer Reviews</h2>

              {reviewsLoading ? (
                <p>Loading reviews...</p>

              ) : reviewsError ? (
                <p className="review-error" role="alert">
                  {reviewsError}
                </p>

              ) : (
                <>
                  <div className="review-summary">

                    <h3>
                      {reviews.length > 0
                        ? (
                            reviews.reduce(
                              (total, review) =>
                                total + Number(review.rating),
                              0
                            ) / reviews.length
                          ).toFixed(1)
                        : "0.0"}
                      /5
                    </h3>

                    <p>
                      {reviews.length}{" "}
                      {reviews.length === 1
                        ? "review"
                        : "reviews"}
                    </p>

                  </div>

                  {reviews.length > 0 ? (
                    <div className="reviews-list">

                      {reviews.map((review) => (
                        <article
                          className="review-card"
                          key={review.id}
                        >

                          <div className="review-card-header">

                            <h3>{review.customer_name}</h3>

                            <span className="review-stars">
                              {"★".repeat(Number(review.rating))}
                              {"☆".repeat(5 - Number(review.rating))}
                            </span>

                          </div>

                          <p className="review-comment">
                            {review.comment}
                          </p>

                          <small>
                            {new Date(
                              review.created_at
                            ).toLocaleDateString()}
                          </small>

                        </article>
                      ))}

                    </div>
                  ) : (
                    <p>
                      This provider has not received any reviews yet.
                      Be the first to review!
                    </p>
                  )}
                </>
              )}

              {/* WRITE REVIEW SECTION */}

              <div className="write-review-section">

                <h3>Write a Review</h3>

                {profileLoading ? (
                  <p>Checking your account...</p>

                ) : !user ? (
                  <div>
                    <p>
                      Please log in with your consumer account
                      to review this provider.
                    </p>

                    <Link to="/login">
                      Login to Review
                    </Link>
                  </div>

                ) : user.role !== "consumer" ? (
                  <p>
                    Only consumer accounts can submit provider reviews.
                  </p>

                ) : reviewEligibilityLoading ? (
                  <p>Checking your review eligibility...</p>

                ) : hasReviewed ? (
                  <p className="review-success" role="status">
                    You have already reviewed this provider.
                    Thank you for sharing your experience!
                  </p>

                ) : (
                  <form
                    className="review-form"
                    onSubmit={handleReviewSubmit}
                  >

                    <div className="review-form-group">

                      <label>Rate this Provider</label>

                      <div className="rating-selector">

                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            type="button"
                            key={star}
                            className={
                              star <= reviewRating
                                ? "rating-star active"
                                : "rating-star"
                            }
                            onClick={() => setReviewRating(star)}
                            aria-label={`Rate ${star} out of 5`}
                            aria-pressed={reviewRating === star}
                          >
                            ★
                          </button>
                        ))}

                      </div>

                      <p>
                        {reviewRating} out of 5 stars
                      </p>

                    </div>

                    <div className="review-form-group">

                      <label htmlFor="reviewComment">
                        Your Comment
                      </label>

                      <textarea
                        id="reviewComment"
                        value={reviewComment}
                        onChange={(e) =>
                          setReviewComment(e.target.value)
                        }
                        placeholder="Share your experience with this provider..."
                        rows="4"
                        required
                      />

                    </div>

                    {reviewMessage && (
                      <p
                        className="review-success"
                        role="status"
                      >
                        {reviewMessage}
                      </p>
                    )}

                    {reviewSubmitError && (
                      <p
                        className="review-error"
                        role="alert"
                      >
                        {reviewSubmitError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="review-submit-btn"
                      disabled={
                        reviewSubmitting ||
                        !reviewComment.trim()
                      }
                    >
                      {reviewSubmitting
                        ? "Submitting Review..."
                        : "Submit Review"}
                    </button>

                  </form>
                )}

              </div>

            </section>

            {/* CONSUMER BOOKING SECTION */}

            <section className="booking-section">

              <h2>Book This Provider</h2>

              <p>
                Submit a service request to {provider.name}.
                The provider will review your booking.
              </p>

              {profileLoading ? (
                <p>Checking your account...</p>

              ) : !user ? (
                <div>
                  <p>
                    Please log in with your consumer account
                    to book this provider.
                  </p>

                  <Link to="/login">
                    Login to Continue
                  </Link>
                </div>

              ) : user.role !== "consumer" ? (
                <p>
                  Booking services is available to consumer accounts only.
                </p>

              ) : (
                <form
                  className="booking-form"
                  onSubmit={handleBookingSubmit}
                >

                  <div className="booking-form-group">

                    <label htmlFor="serviceName">
                      Select Service
                    </label>

                    {services.length > 0 ? (
                      <select
                        id="serviceName"
                        value={serviceName}
                        onChange={(e) =>
                          setServiceName(e.target.value)
                        }
                        required
                      >
                        {services.map((service) => (
                          <option
                            key={service.id}
                            value={service.name}
                          >
                            {service.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        id="serviceName"
                        value={serviceName}
                        onChange={(e) =>
                          setServiceName(e.target.value)
                        }
                        placeholder="Enter the service you need"
                        required
                      />
                    )}

                  </div>

                  <div className="booking-form-group">

                    <label htmlFor="description">
                      Additional Details
                    </label>

                    <textarea
                      id="description"
                      value={description}
                      onChange={(e) =>
                        setDescription(e.target.value)
                      }
                      placeholder="Describe the service you need..."
                      rows="4"
                    />

                  </div>

                  <div className="booking-form-group">

                    <label htmlFor="phoneNumber">
                      Phone Number
                    </label>

                    <input
                      type="tel"
                      id="phoneNumber"
                      value={phoneNumber}
                      onChange={(e) =>
                        setPhoneNumber(e.target.value)
                      }
                      placeholder="e.g. 0712345678"
                      required
                    />

                  </div>

                  <div className="booking-form-group">

                    <label htmlFor="county">
                      County
                    </label>

                    <input
                      type="text"
                      id="county"
                      value={county}
                      onChange={(e) =>
                        setCounty(e.target.value)
                      }
                      placeholder="Enter your county"
                      required
                    />

                  </div>

                  <div className="booking-form-group">

                    <label htmlFor="town">
                      Town
                    </label>

                    <input
                      type="text"
                      id="town"
                      value={town}
                      onChange={(e) =>
                        setTown(e.target.value)
                      }
                      placeholder="Enter your town"
                      required
                    />

                  </div>

                  <div className="booking-form-group">

                    <label htmlFor="location">
                      Specific Service Location
                    </label>

                    <input
                      type="text"
                      id="location"
                      value={location}
                      onChange={(e) =>
                        setLocation(e.target.value)
                      }
                      placeholder="Enter estate, street or landmark"
                      required
                    />

                  </div>

                  <div className="booking-form-group">

                    <label htmlFor="bookingDate">
                      Preferred Date
                    </label>

                    <input
                      type="date"
                      id="bookingDate"
                      value={bookingDate}
                      min={minimumDate}
                      onChange={(e) =>
                        setBookingDate(e.target.value)
                      }
                      required
                    />

                  </div>

                  <div className="booking-form-group">

                    <label htmlFor="bookingTime">
                      Preferred Time
                    </label>

                    <input
                      type="time"
                      id="bookingTime"
                      value={bookingTime}
                      onChange={(e) =>
                        setBookingTime(e.target.value)
                      }
                      required
                    />

                  </div>

                  {bookingMessage && (
                    <p
                      className="booking-success"
                      role="status"
                    >
                      {bookingMessage}
                    </p>
                  )}

                  {bookingError && (
                    <p
                      className="booking-error"
                      role="alert"
                    >
                      {bookingError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="booking-submit-btn"
                    disabled={bookingLoading || !serviceName}
                  >
                    {bookingLoading
                      ? "Submitting Booking..."
                      : "Submit Booking"}
                  </button>

                </form>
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