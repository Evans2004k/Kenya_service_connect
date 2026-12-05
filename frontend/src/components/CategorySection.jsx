
import React from 'react';
import { Link } from "react-router-dom";

function CategorySection() {

  const categories = [
  {
    name: "Plumbing",
    filterValue: "Plumbing",
    count: 412,
    icon: "bi-droplet-fill"
  },
  {
    name: "Electrical",
    filterValue: "Electrical",
    count: 380,
    icon: "bi-lightning-fill"
  },
  {
    name: "Salon & Beauty",
    filterValue: "Hair & beauty",
    count: 290,
    icon: "bi-scissors"
  },
  {
    name: "Transport",
    filterValue: "Transport",
    count: 150,
    icon: "bi-car-front-fill"
  },
  {
    name: "Laundry",
    filterValue: "Laundry",
    count: 200,
    icon: "bi-basket-fill"
  },
  {
    name: "Moving Services",
    filterValue: "Cargo & logistics",
    count: 98,
    icon: "bi-truck"
  },
  {
    name: "Tutors",
    filterValue: "Tutors",
    count: 120,
    icon: "bi-book-half"
  },
  {
    name: "Cleaning",
    filterValue: "Cleaning",
    count: 300,
    icon: "bi-stars"
  }
];

  return (
    <section className="py-5" id="categories">
      <div className="container">

        <div className="text-center mb-4">
          <h2 className="fw-bold">Browse by Category</h2>
          <p className="text-muted">
            Find the right professional for your needs.
          </p>
        </div>

        <div className="row g-4">

          {categories.map((category, index) => (
            <div className="col-6 col-md-4 col-lg-3" key={index}>

              <div className="category-card text-center p-4 h-100">

                <i className={`bi ${category.icon} category-icon`}></i>

                <h5 className="fw-bold mt-3">
                  {category.name}
                </h5>

                <p className="text-muted mb-3">
                  {category.count} providers
                </p>

                
                  <Link
                     to={`/service-providers?category=${encodeURIComponent(category.filterValue)}`}
                     className="btn btn-outline-dark w-100"
                  >
                    Explore
                 </Link>
                

              </div>

            </div>
          ))}

        </div>

      </div>
    </section>
  );
}

export default CategorySection;