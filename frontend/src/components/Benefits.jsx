
import React from 'react';

function Benefits() {

  const benefits = [
    {
      icon: 'bi-shield-check',
      title: 'Trusted Professionals',
      description:
        'Explore provider profiles and customer feedback before making your choice.'
    },
    {
      icon: 'bi-geo-alt',
      title: 'Find Local Services',
      description:
        'Discover service providers operating in your area across Kenya.'
    },
    {
      icon: 'bi-currency-exchange',
      title: 'Compare Prices',
      description:
        'Review available service prices before contacting a provider.'
    },
    {
      icon: 'bi-phone',
      title: 'Direct Communication',
      description:
        'Connect with service providers through direct phone or WhatsApp contact.'
    }
  ];

  return (
    <section className="py-5" id="benefits">

      <div className="container">

        <div className="text-center mb-5">
          <h2 className="fw-bold">Why Choose Kenya Connect?</h2>

          <p className="text-muted">
            Everything you need to find and connect with
            local service professionals.
          </p>
        </div>

        <div className="row g-4">

          {benefits.map((benefit, index) => (
            <div className="col-md-6 col-lg-3" key={index}>

              <div className="benefit-card text-center p-4 h-100">

                <i className={`bi ${benefit.icon} benefit-icon`}></i>

                <h5 className="fw-bold mt-3">
                  {benefit.title}
                </h5>

                <p className="text-muted">
                  {benefit.description}
                </p>

              </div>

            </div>
          ))}

        </div>
      </div>
    </section>
  );
}

export default Benefits;