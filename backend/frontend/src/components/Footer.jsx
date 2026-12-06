
import React from 'react';

function Footer() {
  return (
    <footer className="bg-dark text-white py-5">

      <div className="container">

        <div className="row g-4">

          <div className="col-md-4">

            <h3 className="text-warning fw-bold">
              KenyaConnect
            </h3>

            <p className="text-light">
              Connecting consumers with reliable service
              providers across Kenya. Search, compare
              and connect in one place.
            </p>

          </div>

          <div className="col-md-2">

            <h5 className="fw-bold">Quick Links</h5>

            <ul className="list-unstyled">
              <li><a href="/" className="footer-link">Home</a></li>
              <li><a href="/services" className="footer-link">Services</a></li>
              <li><a href="/service-providers" className="footer-link">Service Providers</a></li>
              <li><a href="/how-it-works" className="footer-link">How It Works</a></li>
            </ul>

          </div>

          <div className="col-md-3">

            <h5 className="fw-bold">For Providers</h5>

            <ul className="list-unstyled">
              <li>
                <a href="/provider/register" className="footer-link">
                  Become a Provider
                </a>
              </li>
              <li>
                <a href="/login" className="footer-link">
                  Provider Login
                </a>
              </li>
            </ul>

          </div>

          <div className="col-md-3">

            <h5 className="fw-bold">Contact Us</h5>

            <p>
              <i className="bi bi-envelope me-2"></i>
              info@kenyaconnect.com
            </p>

            <p>
              <i className="bi bi-telephone me-2"></i>
              +254 746 648 054
            </p>

            <p>
              <i className="bi bi-geo-alt me-2"></i>
              Nairobi, Kenya
            </p>

          </div>

        </div>

        <hr className="border-secondary mt-4" />

        <div className="text-center">
          <p className="mb-0">
            &copy; {new Date().getFullYear()} Kenya Connect.
            All Rights Reserved.
          </p>
        </div>

      </div>
    </footer>
  );
}

export default Footer;