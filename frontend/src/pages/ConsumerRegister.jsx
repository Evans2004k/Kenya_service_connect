
import React, { useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import { registerUser } from "../services/authService";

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
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    // Split full name into first name and last name
    const nameParts = formData.fullName.trim().split(/\s+/);

    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(" ");

    if (!firstName) {
      setError("Please enter your full name.");
      return;
    }

    // Prepare data for Django
    const userData = {
      first_name: firstName,
      last_name: lastName,
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      password: formData.password,
      role: "consumer"
    };

    try {
      setLoading(true);

      const response = await registerUser(userData);

      setMessage(
        `${response.message} Your assigned username is: ${response.user.username}. Please use this username and your password to log in.`
       );
      

      // Clear the form after successful registration
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: ""
      });

    } catch (err) {

      console.error("Consumer registration error:", err);

      const responseData = err.response?.data;

      if (responseData) {
        if (typeof responseData === "string") {
          setError(responseData);
        } else if (responseData.detail) {
          setError(responseData.detail);
        } else {
          const errorMessages = Object.entries(responseData)
            .map(([field, messages]) => {
              const details = Array.isArray(messages)
                ? messages.join(" ")
                : String(messages);

              return `${field}: ${details}`;
            });

          setError(
            errorMessages.join(" | ") ||
            "Registration failed. Please check your details."
          );
        }
      } else {
        setError(
          "Unable to connect to the server. Please check that Django is running."
        );
      }

    } finally {
      setLoading(false);
    }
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

            <button
              type="submit"
              className="auth-btn"
              disabled={loading}
            >
              {loading
                ? "Creating Account..."
                : "Create Consumer Account"}
            </button>

          </form>

          {error && (
            <p className="auth-message" role="alert">
              {error}
            </p>
          )}

          {message && (
  <div
    className="auth-message"
    role="status"
    style={{
      backgroundColor: "#d1e7dd",
      color: "#0f5132",
      padding: "15px",
      borderRadius: "6px",
      marginTop: "15px"
    }}
  >
    <strong>{message}</strong>

    <p style={{ marginTop: "10px", marginBottom: "0" }}>
      Your account is ready. You can now proceed to{" "}
      <Link to="/login">Login here</Link>.
    </p>
  </div>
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
