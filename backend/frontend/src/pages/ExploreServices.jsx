
import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/ExploreServices.css";

// All 12 KenyaConnect service categories
const categories = [
  {
    name: "Plumbing",
    count: 412,
    color: "green",
    description:
      "Residential, commercial and emergency plumbing.",
    services: [
      "Residential plumbers",
      "Commercial plumbers",
      "Emergency plumbing",
      "Mobile plumbing",
    ],
  },
  {
    name: "Electrical",
    count: 380,
    color: "orange",
    description:
      "Wiring, installation, repairs and emergency callouts.",
    services: [
      "Residential electricians",
      "Commercial electricians",
      "Installations & repairs",
      "Emergency electrical",
    ],
  },
  {
    name: "Hair & beauty",
    count: 290,
    color: "pink",
    description:
      "Salons, barbers, makeup artists and nail techs.",
    services: [
      "Hairdressers & barbers",
      "Salons & barbershops",
      "Makeup artists",
      "Nail technicians",
      "Mobile beauty",
    ],
  },
  {
    name: "Transport",
    count: 265,
    color: "blue",
    description:
      "Boda boda, taxis, ride-hailing and airport transfers.",
    services: [
      "Boda boda riders",
      "Taxi services",
      "Ride-hailing drivers",
      "Airport transfers",
    ],
  },
  {
    name: "Cargo & logistics",
    count: 98,
    color: "red",
    description:
      "Pickups, lorries, moving and parcel delivery.",
    services: [
      "Pickup trucks",
      "Lorries & trucks",
      "Moving & relocation",
      "Parcel delivery",
    ],
  },
  {
    name: "Laundry",
    count: 76,
    color: "dark",
    description:
      "Laundry shops, dry cleaning and home pickup.",
    services: [
      "Laundry shops",
      "Dry cleaning",
      "Pickup & delivery",
      "Mobile laundry",
    ],
  },
  {
    name: "Cleaning",
    count: 188,
    color: "blue",
    description:
      "Homes, offices, deep cleaning and commercial.",
    services: [
      "Residential cleaning",
      "Office cleaning",
      "Deep cleaning",
      "Commercial cleaning",
    ],
  },
  {
    name: "Construction & repair",
    count: 231,
    color: "orange",
    description:
      "Carpenters, painters, welders and masons.",
    services: [
      "Carpenters",
      "Painters",
      "Welders",
      "Masonry",
      "General repairs",
    ],
  },
  {
    name: "Automotive",
    count: 143,
    color: "green",
    description:
      "Mechanics, car wash, tyres and auto electricians.",
    services: [
      "Mechanics",
      "Car wash",
      "Tyre repair",
      "Auto electricians",
      "Mobile repair",
    ],
  },
  {
    name: "Technology & IT",
    count: 112,
    color: "pink",
    description:
      "Computer and phone repair, networks, CCTV.",
    services: [
      "Computer repair",
      "Software development",
      "Networking",
      "CCTV installation",
      "Phone repair",
    ],
  },
  {
    name: "Catering & events",
    count: 97,
    color: "red",
    description:
      "Caterers, planners, photographers and décor.",
    services: [
      "Caterers",
      "Event planners",
      "Photographers",
      "Decorators",
      "Equipment rental",
    ],
  },
  {
    name: "Other services",
    count: 164,
    color: "dark",
    description:
      "Tutors, tailors, pest control and gardening.",
    services: [
      "Tutors",
      "Tailors",
      "Pest control",
      "Gardening & landscaping",
    ],
  },
];

function ExploreServices() {
  return (
    <div className="explore-services-page">

      {/* Navigation */}
      <Navbar />

      {/* Hero Section */}
      <section className="services-hero">
        <div className="services-hero-content">
          <h1>Every service, one place.</h1>

          <p>
            Pick a category to see verified providers near you,
            with ratings, prices in KSh and direct phone contacts.
          </p>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section">

        <div className="categories-grid">

          {categories.map((category, index) => (
            <article
              className="category-card"
              key={category.name}
            >

              {/* Provider count */}
              <span
                className={`provider-count ${category.color}`}
              >
                {category.count} pros
              </span>

              {/* Category title */}
              <h2>{category.name}</h2>

              {/* Description */}
              <p className="category-description">
                {category.description}
              </p>

              {/* Subcategories */}
              <div className="subcategory-list">
                {category.services.map((service) => (
                  <span
                    className="subcategory-tag"
                    key={service}
                  >
                    {service}
                  </span>
                ))}
              </div>

              {/* Explore button */}
              <Link
                to={`/service-providers?category=${encodeURIComponent(category.name)}`}
                className="explore-category-btn"
              >
                Explore services
              </Link>

            </article>
          ))}

        </div>

      </section>

      {/* Footer */}
      <Footer />

    </div>
  );
}

export default ExploreServices;
