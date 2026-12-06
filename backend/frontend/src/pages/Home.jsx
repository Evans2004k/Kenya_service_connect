
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import CategorySection from "../components/CategorySection";
import ProviderSection from "../components/ProviderSection";
import HowItWorks from "../components/HowItWorks";
import ProviderCTA from "../components/ProviderCTA";
import Benefits from "../components/Benefits";
import Testimonials from "../components/Testimonial";
import FAQ from "../components/FAQ";
import Footer from "../components/Footer";

function Home() {

  const navigate = useNavigate();

  // Search form states
  const [service, setService] = useState("");
  const [location, setLocation] = useState("");

  // Handle homepage search
  const handleSearch = (e) => {
    e.preventDefault();

    const params = new URLSearchParams();

    params.set("service", service.trim());
    params.set("location", location.trim());

    navigate(`/service-providers?${params.toString()}`);
  };

  return (
    <>
      <Navbar />

      <Hero
        service={service}
        setService={setService}
        location={location}
        setLocation={setLocation}
        onSearch={handleSearch}
      />

      <CategorySection />
      <ProviderSection />
      <HowItWorks />
      <ProviderCTA />
      <Benefits />
      <Testimonials />
      <FAQ />
      <Footer />
    </>
  );
}

export default Home;
