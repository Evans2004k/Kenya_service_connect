
import React from 'react';
import { Link } from 'react-router-dom';

function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
      <div className="container">

        <a className="navbar-brand fw-bold text-warning fs-3" href="/">
          KenyaConnect
        </a>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-3">

            <li className="nav-item">
              <a className="nav-link" href="/">Home</a>
            </li>

            <li className="nav-item">
              <Link to="/services"
              className="nav-link fw-bold">
                Explore services
              </Link>
            </li>

            <li className="nav-item">
              <Link to="/service-providers"
              className="nav-link fw-bold">
              Service Providers
              </Link>
            </li>

            <li className="nav-item">
              <Link to="/how-it-works"
              className="nav-link fw-bold">
              How it works
              </Link>
              
            </li>

            <li>
                <Link
                to="/provider/register"
                className="nav-link fw-bold">
                Become a Provider
                </Link>
            </li>

            <li className="nav-item">
              <Link 
              to="/login"
              className="btn btn-outline-warning fw-bold px-4">
                Login
              </Link>
            </li>

            <br />

            <li className="nav-item">
              <Link
               to="/join"
               className="btn btn-outline-warning fw-bold px-4">
               Join
               </Link>
            </li>

          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
