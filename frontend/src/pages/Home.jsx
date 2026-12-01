import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import CategorySection from '../components/CategorySection';
import ProviderSection from '../components/ProviderSection';
import HowItWorks from '../components/HowItWorks';
import ProviderCTA from '../components/ProviderCTA';
import Benefits from '../components/Benefits';
import Testimonials from '../components/Testimonial';
import FAQ from '../components/FAQ';
import Footer from '../components/Footer';

function Home() {
  return (
    <>
      <Navbar />
      <Hero />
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