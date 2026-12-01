
import React from 'react';

function ProviderSection() {

  const providers = [
    {
      name: 'Murimi Plumbing Works',
      service: 'Plumbing',
      price: 'KSh 800',
      rating: '4.9',
      reviews: 120,
      location: 'Kileleshwa, Nairobi',
      image: 'https://placehold.co/400x250?text=Plumber'
    },
    {
      name: 'Amani Electrical Services',
      service: 'Electrical Services',
      price: 'KSh 500',
      rating: '4.8',
      reviews: 90,
      location: 'Westlands, Nairobi',
      image: 'https://placehold.co/400x250?text=Electrician'
    },
    {
      name: 'Beauty Bliss Salon',
      service: 'Salon Services',
      price: 'KSh 1,000',
      rating: '4.7',
      reviews: 75,
      location: 'Parklands, Nairobi',
      image: 'https://placehold.co/400x250?text=Salon'
    },
    {
      name: 'Heha Movers',
      service: 'Moving Services',
      price: 'KSh 1,500',
      rating: '4.5',
      reviews: 50,
      location: 'Roysambu, Nairobi',
      image: 'https://placehold.co/400x250?text=Movers'
    }
  ];

  return (
    <section className="py-5 bg-light" id="providers">
      <div className="container">

        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold">Featured Service Providers</h2>
            <p className="text-muted">
              Discover professionals near you.
            </p>
          </div>

          <a href="/providers" className="btn btn-outline-dark">
            View All
          </a>
        </div>

        <div className="row g-4">

          {providers.map((provider, index) => (
            <div className="col-md-6 col-lg-3" key={index}>

              <div className="card h-100 shadow-sm">

                <img
                  src={provider.image}
                  className="card-img-top provider-image"
                  alt={provider.service}
                />

                <div className="card-body">

                  <h5 className="card-title fw-bold">
                    {provider.name}
                  </h5>

                  <p className="text-muted mb-2">
                    {provider.service}
                  </p>

                  <p className="fw-bold">
                    From {provider.price}
                  </p>

                  <p>
                    <i className="bi bi-star-fill text-warning"></i>
                    {' '}{provider.rating} ({provider.reviews} reviews)
                  </p>

                  <p className="text-muted">
                    <i className="bi bi-geo-alt"></i>
                    {' '}{provider.location}
                  </p>

                  <span className="badge bg-success mb-3">
                    Mobile Service Available
                  </span>

                  <div className="d-grid">
                    <a href="/providers" className="btn btn-dark">
                      View Profile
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