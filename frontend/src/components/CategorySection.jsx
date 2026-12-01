
import React from 'react';

function CategorySection() {

  const categories = [
    { name: 'Plumbing', icon: 'bi-droplet-fill', count: 412 },
    { name: 'Electrical', icon: 'bi-lightning-fill', count: 380 },
    { name: 'Salon & Beauty', icon: 'bi-scissors', count: 290 },
    { name: 'Transport', icon: 'bi-car-front-fill', count: 150 },
    { name: 'Laundry', icon: 'bi-basket-fill', count: 200 },
    { name: 'Moving Services', icon: 'bi-truck', count: 98 },
    { name: 'Tutors', icon: 'bi-book-fill', count: 120 },
    { name: 'Cleaning', icon: 'bi-stars', count: 300 }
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

                <button className="btn btn-outline-dark btn-sm">
                  Explore
                </button>

              </div>

            </div>
          ))}

        </div>

      </div>
    </section>
  );
}

export default CategorySection;