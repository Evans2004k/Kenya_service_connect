
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import {
  loginUser,
  getUserProfile
} from "../services/authService";

import "../styles/Auth.css";

function Login() {

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {

      // Authenticate user
      await loginUser({
        username,
        password
      });

      // Retrieve user profile
      const profile = await getUserProfile();

      // Redirect according to account role
      const dashboardRoutes = {
        admin: "/admin-dashboard",
        provider: "/provider-dashboard",
        consumer: "/consumer-dashboard"
      };

      const destination = dashboardRoutes[profile.role];

      if (!destination) {
        setMessage("Your account has an invalid role.");
        return;
      }

      navigate(destination, { replace: true });

    } catch (error) {

      console.error("Login error:", error);

      setMessage(
        error.response?.data?.non_field_errors?.[0] ||
        error.response?.data?.detail ||
        "Login failed. Check your username and password."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="auth-page">

        <div className="auth-card">

          <h2>Welcome Back</h2>

          <p className="auth-subtitle">
            Login to your KenyaConnect account.
          </p>

          <form onSubmit={handleSubmit}>

            <div className="auth-form-group">

              <label htmlFor="username">
                Username
              </label>

              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) =>
                  setUsername(e.target.value)
                }
                placeholder="Enter your username"
                required
              />

            </div>

            <div className="auth-form-group">

              <label htmlFor="password">
                Password
              </label>

              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                placeholder="Enter your password"
                required
              />

            </div>

            <button
              type="submit"
              className="auth-btn"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>

          </form>

          {message && (
            <p className="auth-message" role="alert">
              {message}
            </p>
          )}

          <p className="auth-switch">
            Don't have an account?{" "}
            <Link to="/join">
              Join KenyaConnect
            </Link>
          </p>

        </div>

      </main>

      <Footer />
    </>
  );
}

export default Login;
