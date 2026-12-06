
import React from 'react';

function HowItWorks() {

  const steps = [
    {
      number: '01',
      icon: 'bi-search',
      title: 'Search for a Service',
      description:
        'Choose the service you need and enter your location to discover available professionals.'
    },
    {
      number: '02',
      icon: 'bi-person-check',
      title: 'Compare Providers',
      description:
        'Browse profiles, compare prices, check ratings and read customer reviews.'
    },
    {
      number: '03',
      icon: 'bi-telephone',
      title: 'Connect Directly',
      description:
        'Contact your preferred professional through phone or WhatsApp and arrange the service.'
    }
  ];

  return (
    <section className="how-section py-5" id="how-it-works">

      <div className="container">

        <div className="text-center mb-5">
          <h2 className="fw-bold">How Kenya Connect Works</h2>
          <p>
            Finding the right professional is simple.
            Follow these three steps.
          </p>
        </div>

        <div className="row g-4">

          {steps.map((step, index) => (
            <div className="col-md-4" key={index}>

              <div className="how-card text-center p-4 h-100">

                <div className="step-number">
                  {step.number}
                </div>

                <i className={`bi ${step.icon} how-icon`}></i>

                <h4 className="fw-bold mt-3">
                  {step.title}
                </h4>

                <p className="text-muted">
                  {step.description}
                </p>

              </div>

            </div>
          ))}

        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
