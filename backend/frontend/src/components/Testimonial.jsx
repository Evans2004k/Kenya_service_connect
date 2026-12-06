
import React from 'react';

function Testimonials() {

  const reviews = [
    {
      name: 'Jane Wanjiku',
      location: 'Nairobi',
      review:
        'I found a reliable plumber in my area without spending hours searching.',
      rating: 5
    },
    {
      name: 'Brian Mwangi',
      location: 'Kiambu',
      review:
        'The platform makes it easier to discover and compare local service providers.',
      rating: 5
    },
    {
      name: 'Mary Achieng',
      location: 'Mombasa',
      review:
        'I like how easy it is to find different services in one place.',
      rating: 4
    }
  ];

  return (
    <section className="py-5 bg-light">

      <div className="container">

        <div className="text-center mb-5">
          <h2 className="fw-bold">What People Say</h2>
          <p className="text-muted">
            Experiences from our community.
          </p>
        </div>

        <div className="row g-4">

          {reviews.map((review, index) => (
            <div className="col-md-4" key={index}>

              <div className="card border-0 shadow-sm h-100">

                <div className="card-body p-4">

                  <div className="text-warning mb-3">
                    {Array.from(
                      { length: review.rating },
                      (_, i) => (
                        <i key={i} className="bi bi-star-fill me-1"></i>
                      )
                    )}
                  </div>

                  <p className="card-text">
                    "{review.review}"
                  </p>

                  <hr />

                  <h6 className="fw-bold mb-1">
                    {review.name}
                  </h6>

                  <small className="text-muted">
                    {review.location}
                  </small>

                </div>

              </div>

            </div>
          ))}

        </div>
      </div>
    </section>
  );
}

export default Testimonials;