
import React from 'react';
import { useState } from "react";

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

import ProviderHero from '../components/ProviderHero';
import ProviderForm from '../components/ProviderForm';
import SubscriptionCard from '../components/SubscriptionCard';

import '../styles/BecomeProvider.css';

function BecomeProvider() {
  return (
    <>
      <Navbar />

      <ProviderHero />

      <section className="provider-registration py-5">

        <div className="container">

          <div className="row justify-content-center align-items-center g-5">

            <div className="col-lg-5 col-md-9">
              <ProviderForm />
            </div>

            <div className="col-lg-4 col-md-8">
              <SubscriptionCard />
            </div>

          </div>

        </div>

      </section>

      <Footer />
    </>
  );
}

export default BecomeProvider;
