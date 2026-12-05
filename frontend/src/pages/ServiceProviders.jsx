
import { useState, useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ProviderCard from "../components/providerCard";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import "../styles/ServiceProviders.css";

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
  "Tutors",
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

// Read search parameters from the URL
const [searchParams] = useSearchParams();

// Read search information from the URL
const initialService = searchParams.get("service") || "";
const initialLocation = searchParams.get("location") || "";

//provider data state
const [providers, setProviders] = useState([]);

const [loading, setLoading] = useState(true);

const [error, setError] = useState("");

useEffect(() => {

  const controller = new AbortController();

  const fetchProviders = async () => {

    try {

      setLoading(true);
      setError("");

      const response = await fetch("/data/providers.json", {
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error(
          `HTTP Error: ${response.status}`
        );
      }

      const data = await response.json();

  

      if (!Array.isArray(data)) {
        throw new Error("Provider data must be a JSON array.");
      }

      setProviders(data);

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

  fetchProviders();

  return () => controller.abort();

}, []);

  // Search state
  const [search, setSearch] = useState(initialService);

  const [locationSearch, setLocationSearch] = useState(initialLocation);
  

  // Filter states
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedCounty, setSelectedCounty] = useState("");
  const [mobileOnly, setMobileOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [minRating, setMinRating] = useState("0");

  // Sorting state
  const [sortBy, setSortBy] = useState("rating");

  const filteredProviders = useMemo(() => {
    const searchTerm = search.toLowerCase().trim();
    const locationTerm = locationSearch.toLowerCase().trim();

    const results = providers.filter((provider) => {
      const searchableText = [
        provider.name,
        provider.category,
        provider.location,
        provider.county,
      ]
        .filter((value) => typeof value === "string")
        .join(" ")
        .toLowerCase();

      return (
  searchableText.includes(searchTerm) &&

  (
    !locationTerm ||
    provider.county?.toLowerCase().includes(locationTerm) ||
    provider.location?.toLowerCase().includes(locationTerm)
  ) &&

  (!selectedCategory ||
    provider.category === selectedCategory) &&

  (!selectedCounty ||
    provider.county === selectedCounty) &&

  (!mobileOnly || provider.mobileService) &&

  (!verifiedOnly || provider.verified) &&

  Number(provider.rating) >= Number(minRating)
);
    });

    return results.sort((a, b) => {
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "price") return a.price - b.price;
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return 0;
    });
  }, [
    providers,
    search,
    locationSearch,
    selectedCategory,
    selectedCounty,
    mobileOnly,
    verifiedOnly,
    minRating,
    sortBy,
  ]);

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
    name="serviceSearch"
    placeholder="Search a service, business or person"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
  />

  <br />
  <br />

  <input
    type="text"
    name="locationSearch"
    placeholder="Enter county or town"
    value={locationSearch}
    onChange={(e) => setLocationSearch(e.target.value)}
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
                setLocationSearch("");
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
              {loading ? (
                <p>Loading service providers...</p>
              ) : error ? (
                <p className="error" role="alert">{error}</p>
              ) : filteredProviders.length > 0 ? (
                filteredProviders.map((provider) => (
                  <ProviderCard key={provider.id} provider={provider} />
                ))
              ) : (
                <p className="no-results">
                  No matching service providers found.
                </p>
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
