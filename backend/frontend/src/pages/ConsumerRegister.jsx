
import React, { useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import "../styles/Auth.css";

function ConsumerRegister() {

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setMessage(
      "Consumer registration form validated successfully. Backend integration will follow."
    );
  };

  return (
    <>
      <Navbar />

      <main className="auth-page">

        <div className="auth-card">

          <h2>Create Consumer Account</h2>

          <p className="auth-subtitle">
            Join KenyaConnect and find trusted professionals.
          </p>

          <form onSubmit={handleSubmit}>

            <div className="auth-form-group">
              <label htmlFor="fullName">Full Name</label>

              <input
                type="text"
                id="fullName"
                name="fullName"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={handleChange}
                minLength="3"
                required
              />
            </div>

            <div className="auth-form-group">
              <label htmlFor="email">Email Address</label>

              <input
                type="email"
                id="email"
                name="email"
                placeholder="example@gmail.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-form-group">
              <label htmlFor="phone">Phone Number</label>

              <input
                type="tel"
                id="phone"
                name="phone"
                placeholder="0712345678"
                pattern="(0[17][0-9]{8}|254[17][0-9]{8})"
                title="Enter a valid Kenyan mobile number."
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-form-group">
              <label htmlFor="password">Password</label>

              <input
                type="password"
                id="password"
                name="password"
                placeholder="Create a password"
                minLength="8"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-form-group">
              <label htmlFor="confirmPassword">
                Confirm Password
              </label>

              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                placeholder="Confirm your password"
                minLength="8"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="auth-btn">
              Create Consumer Account
            </button>

          </form>

          {message && (
            <p className="auth-message" role="status">
              {message}
            </p>
          )}

          <p className="auth-switch">
            Already registered?{" "}
            <Link to="/login">Login here</Link>
          </p>

          <p className="auth-switch">
            Want to register a business?{" "}
            <Link to="/provider/register">
              Join as a provider
            </Link>
          </p>

        </div>

      </main>

      <Footer />
    </>
  );
}

export default ConsumerRegister;
