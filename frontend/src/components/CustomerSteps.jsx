
import React from "react";
import { Link } from "react-router-dom";

function CustomerSteps() {

  const steps = [
    {
      number: "01",
      title: "Search for a service",
      description:
        "Choose the service you need and enter your county, town or neighbourhood to find professionals near you."
    },
    {
      number: "02",
      title: "Compare providers",
      description:
        "Explore provider profiles, compare prices in KSh, check customer ratings, reviews and available services."
    },
    {
      number: "03",
      title: "Contact and arrange",
      description:
        "Call or WhatsApp your preferred provider directly and agree on the service, price and appointment."
    }
  ];

  return (
    <section className="customer-section">

      <div className="section-heading">
        <span>FOR CUSTOMERS</span>
        <h2>Find the right professional in three simple steps.</h2>
        <p>
          Getting the service you need should be simple.
          Here is how to get started.
        </p>
      </div>

      <div className="steps-container">

        {steps.map((step) => (
          <div className="step-card" key={step.number}>

            <div className="step-number">
              {step.number}
            </div>

            <h3>{step.title}</h3>

            <p>{step.description}</p>

          </div>
        ))}

      </div>

      <div className="steps-action">
        <Link to="/" className="how-btn">
          Find a service
        </Link>
      </div>

    </section>
  );
}

export default CustomerSteps;
