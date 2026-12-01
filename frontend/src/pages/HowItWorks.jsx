
import React from "react";

// Import shared components
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

// Import How It Works components
import HowItWorksHero from "../components/HowItWorksHero";
import CustomerSteps from "../components/CustomerSteps";
import ProviderSteps from "../components/ProviderSteps";

// Import stylesheet
import "../styles/HowItWorks.css";

function HowItWorks() {
  return (
    <>
      <Navbar />

      <main className="how-it-works-page">

        {/* Hero section */}
        <HowItWorksHero />

        {/* Customer journey */}
        <CustomerSteps />

        {/* Provider journey */}
        <ProviderSteps />

      </main>

      <Footer />
    </>
  );
}

export default HowItWorks;
