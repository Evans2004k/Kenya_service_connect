
import React from "react";
import { Link } from "react-router-dom";

function ProviderSteps() {

  const steps = [
    {
      number: "01",
      title: "Create a provider account",
      description:
        "Register your business using your name, business details and Kenyan phone number."
    },
    {
      number: "02",
      title: "Complete your profile",
      description:
        "Add your services, business description, photos, working hours and the areas you cover. Subscribe for KSh 300 per month."
    },
    {
      number: "03",
      title: "Start getting customers",
      description:
        "Make your business visible to potential customers. Receive calls and WhatsApp enquiries directly from your listing."
    }
  ];

  return (
    <section className="provider-section">

      <div className="section-heading provider-heading">
        <span>FOR SERVICE PROVIDERS</span>
        <h2>Grow your business with Kenya Connect.</h2>
        <p>
          Reach more customers and make your services
          easier to discover.
        </p>
      </div>

      <div className="steps-container">

        {steps.map((step) => (
          <div className="step-card provider-card" key={step.number}>

            <div className="step-number">
              {step.number}
            </div>

            <h3>{step.title}</h3>

            <p>{step.description}</p>

          </div>
        ))}

      </div>

      <div className="steps-action">

        <Link to="/provider/register" className="provider-btn">
          Join for KSh 300 / month
        </Link>

      </div>

    </section>
  );
}

export default ProviderSteps;
