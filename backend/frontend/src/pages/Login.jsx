
import React, { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/Auth.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    setMessage(
      "Login form validated. Backend authentication will be connected later."
    );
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
              <label htmlFor="email">Email Address</label>

              <input
                type="email"
                id="email"
                name="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="auth-form-group">
              <label htmlFor="password">Password</label>

              <input
                type="password"
                id="password"
                name="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength="8"
                required
              />
            </div>

            <div className="auth-extra">
              <label>
                <input type="checkbox" />
                Remember me
              </label>

              <Link to="/forgot-password">
                Forgot password?
              </Link>
            </div>

            <button type="submit" className="auth-btn">
              Login
            </button>

          </form>

          {message && (
            <p className="auth-message" role="status">
              {message}
            </p>
          )}

          <p className="auth-switch">
            Don't have an account?{" "}
            <Link to="/join">Join KenyaConnect</Link>
          </p>

        </div>
      </main>

      <Footer />
    </>
  );
}

export default Login;
