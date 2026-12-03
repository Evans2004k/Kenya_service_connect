
import React, { useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import "../styles/ServiceProviders.css";

// Provider images
import plumberImage from "../assets/providers/provider-plumber.jpg";
import electricianImage from "../assets/providers/provider-electrician.jpg";
import salonImage from "../assets/providers/provider-salon.jpg";
import moversImage from "../assets/providers/Heha-Movers.webp";

// Demonstration provider data
const providers = [
  {
    id: 1,
    name: "Murimi Plumbing works",
    category: "Plumbing",
    description: "Plumbing services",
    price: 800,
    rating: 4.9,
    reviews: 120,
    location: "Kileleshwa, Nairobi",
    image: plumberImage,
    phone: "0712345678",
    mobile: true,
    verified: true,
    open: true,
  },
  {
    id: 2,
    name: "Amani Electrical services",
    category: "Electrical",
    description: "Electrical services",
    price: 500,
    rating: 4.8,
    reviews: 90,
    location: "Westlands, Nairobi",
    image: electricianImage,
    phone: "0712345678",
    mobile: true,
    verified: true,
    open: true,
  },
  {
    id: 3,
    name: "Beauty Bliss Salon",
    category: "Hair & beauty",
    description: "Salon services",
    price: 1000,
    rating: 4.7,
    reviews: 75,
    location: "Parklands, Nairobi",
    image: salonImage,
    phone: "0712345678",
    mobile: true,
    verified: true,
    open: true,
  },
  {
    id: 4,
    name: "Heha Movers",
    category: "Transport",
    description: "Moving services",
    price: 1500,
    rating: 4.5,
    reviews: 50,
    location: "Roysambu, Nairobi",
    image: moversImage,
    phone: "0712345678",
    mobile: true,
    verified: false,
    open: true,
  },
];

const categories = [
  "Plumbing",
  "Electrical",
  "Hair & beauty",
  "Transport",
  "Cargo & logistics",
  "Laundry",
  "Cleaning",
  "Construction & repair",
  "Automotive",
  "Technology & IT",
  "Catering & events",
  "Other Services",
];

const counties = [
  "Kiambu",
  "Kisumu",
  "Mombasa",
  "Nairobi",
  "Nakuru",
  "Homabay",
  "Meru",
  "Eldoret",
];

function ServiceProviders() {

  // Search state
  const [search, setSearch] = useState("");

  // Filter states
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedCounty, setSelectedCounty] = useState("");
  const [mobileOnly, setMobileOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [minRating, setMinRating] = useState("0");

  // Sorting state
  const [sortBy, setSortBy] = useState("rating");

  // Filter providers
  let filteredProviders = providers.filter((provider) => {

    const searchMatch =
      provider.name.toLowerCase().includes(search.toLowerCase()) ||
      provider.category.toLowerCase().includes(search.toLowerCase()) ||
      provider.location.toLowerCase().includes(search.toLowerCase());

    const categoryMatch =
      !selectedCategory ||
      provider.category === selectedCategory;

    const countyMatch =
      !selectedCounty ||
      provider.location.toLowerCase().includes(selectedCounty.toLowerCase());

    const mobileMatch =
      !mobileOnly || provider.mobile;

    const verifiedMatch =
      !verifiedOnly || provider.verified;

    const ratingMatch =
      provider.rating >= Number(minRating);

    return (
      searchMatch &&
      categoryMatch &&
      countyMatch &&
      mobileMatch &&
      verifiedMatch &&
      ratingMatch
    );
  });

  // Sort providers
  filteredProviders.sort((a, b) => {
    if (sortBy === "rating") {
      return b.rating - a.rating;
    }

    if (sortBy === "price") {
      return a.price - b.price;
    }

    if (sortBy === "name") {
      return a.name.localeCompare(b.name);
    }

    return 0;
  });

  return (
    <>
      <Navbar />

      <main className="providers-page">

        {/* HERO SECTION */}

        <section className="providers-hero">

          <h1>Service providers</h1>

          <div className="provider-search">

            <input
              type="text"
              placeholder="search a service, business or person"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

          </div>

          <div className="county-list">

            {counties.map((county) => (
              <button
                key={county}
                className={
                  selectedCounty === county
                    ? "county-btn active"
                    : "county-btn"
                }
                onClick={() =>
                  setSelectedCounty(
                    selectedCounty === county ? "" : county
                  )
                }
              >
                {county}
              </button>
            ))}

          </div>

        </section>


        {/* DIRECTORY SECTION */}

        <section className="provider-directory">

          {/* SIDEBAR */}

          <aside className="provider-sidebar">

            <h2>CATEGORY</h2>

            <div className="category-list">

              {categories.map((category) => (
                <button
                  key={category}
                  className={
                    selectedCategory === category
                      ? "category-btn active"
                      : "category-btn"
                  }
                  onClick={() =>
                    setSelectedCategory(
                      selectedCategory === category ? "" : category
                    )
                  }
                >
                  {category}
                </button>
              ))}

            </div>

            <h2>FILTERS</h2>

            <label className="filter-option">
              <input
                type="checkbox"
                checked={mobileOnly}
                onChange={(e) => setMobileOnly(e.target.checked)}
              />
              Mobile / on-site services
            </label>

            <label className="filter-option">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
              />
              Verified only
            </label>

            <label className="filter-label">
              Minimum rating
            </label>

            <select
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
            >
              <option value="0">Any</option>
              <option value="3">3 stars and above</option>
              <option value="4">4 stars and above</option>
              <option value="4.5">4.5 stars and above</option>
            </select>

            <label className="filter-label">
              Sort by
            </label>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="rating">Highest rated</option>
              <option value="price">Lowest price</option>
              <option value="name">Name A-Z</option>
            </select>

            <button
              className="clear-filters"
              onClick={() => {
                setSelectedCategory("");
                setSelectedCounty("");
                setMobileOnly(false);
                setVerifiedOnly(false);
                setMinRating("0");
                setSortBy("rating");
                setSearch("");
              }}
            >
              Clear filters
            </button>

          </aside>


          {/* PROVIDER CARDS */}

          <div className="provider-results">

            <div className="results-heading">
              <h2>Available service providers</h2>

              <p>
                {filteredProviders.length} providers found
              </p>
            </div>

            <div className="provider-grid">

              {filteredProviders.length > 0 ? (

                filteredProviders.map((provider) => (

                  <div className="provider-card" key={provider.id}>

                    <img
                      src={provider.image}
                      alt={provider.name}
                      className="provider-image"
                    />

                    <div className="provider-card-content">

                      <h3>{provider.name}</h3>

                      <p>
                        {provider.description}, from Ksh {provider.price}
                      </p>

                      <p className="provider-rating">
                        ★ {provider.rating} ({provider.reviews})
                        {" · "}
                        {provider.open ? "Open now" : "Closed"}
                      </p>

                      <p>{provider.location}</p>

                      <div className="provider-status">
                        {provider.mobile && (
                          <span>Mobile service</span>
                        )}

                        {provider.verified && (
                          <span className="verified-badge">
                            Verified
                          </span>
                        )}
                      </div>

                      <Link
                        to={`/providers/${provider.id}`}
                        className="view-profile-btn"
                      >
                        View Profile
                      </Link>

                      <a
                        href={`tel:${provider.phone}`}
                        className="call-provider-btn"
                      >
                        Call: {provider.phone}
                      </a>

                    </div>

                  </div>

                ))

              ) : (

                <div className="no-results">
                  <h3>No providers found</h3>
                  <p>
                    Try changing your search or filters.
                  </p>
                </div>

              )}

            </div>

          </div>

        </section>


        {/* BECOME A PROVIDER CTA */}

        <section className="provider-cta">

          <h2>List your service today</h2>

          <p>
            Reach thousands of customers for KSh 300 a month.
            No commission on jobs you book.
          </p>

          <Link
            to="/provider/register"
            className="cta-provider-btn"
          >
            Get listed
          </Link>

        </section>

      </main>

      <Footer />

    </>
  );
}

export default ServiceProviders;
