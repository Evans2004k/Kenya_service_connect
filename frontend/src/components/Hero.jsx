
import React from 'react';

function Hero() {
  return (
    <section className="hero-section" id="home">
      <div className="container text-center">

        <h1 className="display-3 fw-bold">
          Find Trusted Professionals Near You.
        </h1>

        <p className="lead mt-3">
          Connect with reliable service providers across Kenya.
          Find plumbers, electricians, tutors, salons,
          transport services and more.
        </p>

        <form className="hero-search mt-4">
          <div className="row g-2 justify-content-center">

            <div className="col-md-5">
              <input
                type="text"
                className="form-control form-control-lg"
                placeholder="What service do you need?"
              />
            </div>

            <div className="col-md-3">
              <input
                type="text"
                className="form-control form-control-lg"
                placeholder="Enter your location"
              />
            </div>

            <div className="col-md-2">
              <button
                type="button"
                className="btn btn-dark btn-lg w-100"
              >
                <i className="bi bi-search"></i> Search
              </button>
            </div>

          </div>
        </form>

        <a href="#categories" className="btn btn-warning btn-lg mt-4">
          Explore Services
        </a>

      </div>
    </section>
  );
}

export default Hero;