
import { useState, useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";

import ProviderCard from "../components/providerCard";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import "../styles/ServiceProviders.css";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/").replace(/\/+$/, "");
const API_URL = `${API_BASE}/provider/list/`;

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
  "Kirinyaga",
  "Eldoret",
];

function ServiceProviders() {
  const [searchParams] = useSearchParams();

  // Read search information from the URL
  const initialService = searchParams.get("service") || "";
  const initialLocation = searchParams.get("location") || "";
  const initialCategory = searchParams.get("category") || "";

  // Provider data
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search state
  const [search, setSearch] = useState(initialService);
  const [locationSearch, setLocationSearch] = useState(initialLocation);

  // Filter states
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedCounty, setSelectedCounty] = useState("");
  const [mobileOnly, setMobileOnly] = useState(false);

  // Sorting state
  const [sortBy, setSortBy] = useState("name");

  // Fetch providers from Django
  useEffect(() => {
    const controller = new AbortController();

    const fetchProviders = async () => {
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
          throw new Error(
            `Unable to load providers. HTTP Error: ${response.status}`
          );
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error(
            "The provider API did not return a valid list."
          );
        }

        // Convert Django field names into React field names
        const formattedProviders = data.map((business) => ({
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
            .filter(
              (value, index, array) =>
                array.indexOf(value) === index
            )
            .join(", "),

          image: business.business_image,
          mobileService: business.mobile_service,

          // Customer reviews and ratings from Django
          price: null,
          rating: business.average_rating ?? 0,
          reviews: business.total_reviews ?? 0,

          // Read the actual verification status from Django
          verified: business.is_verified === true,
        }));

        setProviders(formattedProviders);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Provider loading error:", err);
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

  // Filter and sort providers
  const filteredProviders = useMemo(() => {
    const searchTerm = search.toLowerCase().trim();
    const locationTerm = locationSearch.toLowerCase().trim();

    const results = providers.filter((provider) => {
      const searchableText = [
        provider.name,
        provider.category,
        provider.description,
        provider.location,
        provider.county,
        provider.town,
      ]
        .filter((value) => typeof value === "string")
        .join(" ")
        .toLowerCase();

      return (
        searchableText.includes(searchTerm) &&

        (
          !locationTerm ||
          provider.county?.toLowerCase().includes(locationTerm) ||
          provider.town?.toLowerCase().includes(locationTerm) ||
          provider.location?.toLowerCase().includes(locationTerm)
        ) &&

        (
          !selectedCategory ||
          provider.category === selectedCategory
        ) &&

        (
          !selectedCounty ||
          provider.county === selectedCounty
        ) &&

        (
          !mobileOnly ||
          provider.mobileService
        )
      );
    });

    return results.sort((a, b) => {
      if (sortBy === "name") {
        return (a.name || "").localeCompare(b.name || "");
      }

      return 0;
    });
  }, [
    providers,
    search,
    locationSearch,
    selectedCategory,
    selectedCounty,
    mobileOnly,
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
                type="button"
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
                  type="button"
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

            <label className="filter-label">
              Sort by
            </label>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="name">Name A-Z</option>
            </select>

            <button
              type="button"
              className="clear-filters"
              onClick={() => {
                setSelectedCategory("");
                setLocationSearch("");
                setSelectedCounty("");
                setMobileOnly(false);
                setSortBy("name");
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
                <p className="error" role="alert">
                  {error}
                </p>
              ) : filteredProviders.length > 0 ? (
                filteredProviders.map((provider) => (
                  <ProviderCard
                    key={provider.id}
                    provider={provider}
                  />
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
