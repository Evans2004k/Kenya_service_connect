
import React from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import "../styles/Auth.css";

function Join() {
  return (
    <>
      <Navbar />

      <main className="join-page">

        <div className="join-container">

          <h1>Join KenyaConnect</h1>

          <p className="join-subtitle">
            Choose how you would like to use KenyaConnect.
          </p>

          <div className="join-options">

            {/* CONSUMER OPTION */}

            <div className="join-option-card">

              <div className="join-icon">
                <i className="bi bi-person-circle"></i>
              </div>

              <h2>Join as a Consumer</h2>

              <p>
                Looking for reliable professionals?
                Create a free account to discover, contact
                and hire trusted service providers.
              </p>

              <ul>
                <li>Find professionals across Kenya.</li>
                <li>Search and filter service providers.</li>
                <li>Contact businesses directly.</li>
                <li>Rate and review services.</li>
              </ul>

              <Link
                to="/consumer/register"
                className="join-option-btn consumer-btn"
              >
                Continue as Consumer
              </Link>

            </div>


            {/* SERVICE PROVIDER OPTION */}

            <div className="join-option-card">

              <div className="join-icon">
                <i className="bi bi-briefcase"></i>
              </div>

              <h2>Join as a Service Provider</h2>

              <p>
                Do you offer professional services?
                Register your business and connect
                with potential customers.
              </p>

              <ul>
                <li>Advertise your business.</li>
                <li>Reach customers across Kenya.</li>
                <li>Display your services and contacts.</li>
                <li>Build your business reputation.</li>
              </ul>

              <Link
                to="/provider/register"
                className="join-option-btn provider-btn"
              >
                Continue as Provider
              </Link>

            </div>

          </div>

          <p className="join-login">
            Already have an account?{" "}
            <Link to="/login">Login here</Link>
          </p>

        </div>

      </main>

      <Footer />
    </>
  );
}

export default Join;
