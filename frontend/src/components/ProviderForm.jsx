
import React, { useState } from 'react';
import API from '../services/api';

function ProviderForm() {

  const initialFormData = {
    businessName: '',
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    category: '',
    county: '',
    town: '',
    location: '',
    description: '',
    mobileService: false
  };

  const [formData, setFormData] = useState(initialFormData);
  const [businessImage, setBusinessImage] = useState(null);

  const [message, setMessage] = useState('');
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Handle text inputs and checkbox
  const handleChange = (e) => {

    const { name, value, type, checked } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Submit provider registration
  const handleSubmit = async (e) => {

    e.preventDefault();

    setMessage('');
    setUsername('');
    setIsSuccess(false);

    // Validate password
    if (formData.password.length < 8) {
      setMessage('Password must contain at least 8 characters.');
      return;
    }

    // Confirm password
    if (formData.password !== formData.confirmPassword) {
      setMessage('Passwords do not match.');
      return;
    }

    // Validate business image
    if (!businessImage) {
      setMessage('Please upload your business profile image.');
      return;
    }

    
// Prepare data for Django
const registrationData = new FormData();

registrationData.append('businessName', formData.businessName);
registrationData.append('fullName', formData.fullName);
registrationData.append('email', formData.email);
registrationData.append('phone', formData.phone);
registrationData.append('password', formData.password);
registrationData.append('category', formData.category);
registrationData.append('county', formData.county);
registrationData.append('town', formData.town);
registrationData.append('location', formData.location);
registrationData.append('description', formData.description);
registrationData.append('businessImage', businessImage);
registrationData.append('mobileService', formData.mobileService);

    try {

      setIsLoading(true);

      // Send registration data to Django backend
      const response = await API.post(
  'provider/register/',
  registrationData,
  {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  }
);

      // Get generated username from backend
      setUsername(response.data.user.username);

      setMessage(response.data.message);
      setIsSuccess(true);

      // Clear form after successful registration
      setFormData(initialFormData);
      setBusinessImage(null);

      const imageInput = document.getElementById('businessImage');

      if (imageInput) {
        imageInput.value = '';
      }

    } catch (error) {

      console.error('Provider registration error:', error);

      if (error.response?.data) {

        const errors = error.response.data;

        if (typeof errors === 'string') {
          setMessage(errors);
        } else if (errors.detail) {
          setMessage(errors.detail);
        } else {
          const firstError = Object.values(errors).flat()[0];
          setMessage(
            firstError || 'Registration failed. Please check your details.'
          );
        }

      } else {

        setMessage(
          'Unable to connect to the server. Please check that the Django backend is running.'
        );

      }

    } finally {

      setIsLoading(false);

    }
  };

  return (
    <div className="provider-form-card">

      <h3 className="fw-bold mb-5">
        Tell Us About Your Business
      </h3>

      <form onSubmit={handleSubmit}>

        {/* BUSINESS NAME */}

        <div className="mb-3">
          <label className="form-label fw-bold">
            Business Name/Username:
          </label>

          <input
            type="text"
            name="businessName"
            className="form-control"
            placeholder="Enter business name"
            value={formData.businessName}
            onChange={handleChange}
            required
          />

          <small className="text-muted">
            Your business name will become your login username.
          </small>
        </div>

        {/* FULL NAME */}

        <div className="mb-3">
          <label className="form-label fw-bold">
            Your Full Name:
          </label>

          <input
            type="text"
            name="fullName"
            className="form-control"
            placeholder="Enter your full name"
            value={formData.fullName}
            onChange={handleChange}
            required
          />
        </div>

        {/* EMAIL */}

        <div className="mb-3">
          <label className="form-label fw-bold">
            Email:
          </label>

          <input
            type="email"
            name="email"
            className="form-control"
            placeholder="example@gmail.com"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        {/* PHONE */}

        <div className="mb-3">
          <label className="form-label fw-bold">
            Phone Number:
          </label>

          <input
            type="tel"
            name="phone"
            className="form-control"
            placeholder="e.g. 0712345678"
            value={formData.phone}
            onChange={handleChange}
            required
          />
        </div>

        {/* PASSWORD */}

        <div className="mb-3">
          <label className="form-label fw-bold">
            Create Password:
          </label>

          <input
            type="password"
            name="password"
            className="form-control"
            placeholder="Create your password"
            value={formData.password}
            onChange={handleChange}
            minLength={8}
            autoComplete="new-password"
            required
          />

          <small className="text-muted">
            Use at least 8 characters.
          </small>
        </div>

        {/* CONFIRM PASSWORD */}

        <div className="mb-3">
          <label className="form-label fw-bold">
            Confirm Password:
          </label>

          <input
            type="password"
            name="confirmPassword"
            className="form-control"
            placeholder="Confirm your password"
            value={formData.confirmPassword}
            onChange={handleChange}
            minLength={8}
            autoComplete="new-password"
            required
          />
        </div>

        {/* CATEGORY */}

        <div className="mb-3">
          <label className="form-label fw-bold">
            Business Category:
          </label>

          <select
            name="category"
            className="form-select"
            value={formData.category}
            onChange={handleChange}
            required
          >
            <option value="">Choose a category</option>
            <option value="Plumbing">Plumbing</option>
            <option value="Electrical">Electrical</option>
            <option value="Hair & beauty">Hair & beauty</option>
            <option value="Transport">Transport</option>
            <option value="Cargo & logistics">Cargo & logistics</option>
            <option value="Laundry">Laundry</option>
            <option value="Cleaning">Cleaning</option>
            <option value="Construction & repair">Construction & repair</option>
            <option value="Automotive">Automotive</option>
            <option value="Technology & IT">Technology & IT</option>
            <option value="Catering & events">Catering & events</option>
            <option value="Tutors">Tutors</option>
            <option value="Other Services">Other Services</option>
          </select>
        </div>

        {/* COUNTY */}

        <div className="mb-3">
          <label className="form-label fw-bold">
            County:
          </label>

          <input
            type="text"
            name="county"
            className="form-control"
            placeholder="e.g. Kirinyaga"
            value={formData.county}
            onChange={handleChange}
            required
          />
        </div>

        {/* TOWN */}

        <div className="mb-3">
          <label className="form-label fw-bold">
            Town:
          </label>

          <input
            type="text"
            name="town"
            className="form-control"
            placeholder="e.g. Kutus"
            value={formData.town}
            onChange={handleChange}
            required
          />
        </div>

        {/* ADDITIONAL LOCATION */}

        <div className="mb-3">
          <label className="form-label fw-bold">
            Specific Location / Neighbourhood:
          </label>

          <input
            type="text"
            name="location"
            className="form-control"
            placeholder="e.g. Near Kirinyaga University"
            value={formData.location}
            onChange={handleChange}
          />
        </div>

        {/* BUSINESS IMAGE */}

        <div className="mb-3">

          <label
            htmlFor="businessImage"
            className="form-label fw-bold"
          >
            Business Profile Image:
          </label>

          <input
            type="file"
            id="businessImage"
            name="businessImage"
            className="form-control"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) =>
              setBusinessImage(e.target.files[0] || null)
            }
            required
          />

          <small className="text-muted">
            Upload a business logo or service photograph.
          </small>

        </div>

        {/* MOBILE SERVICE */}

        <div className="form-check mb-3">

          <input
            type="checkbox"
            id="mobileService"
            name="mobileService"
            className="form-check-input"
            checked={formData.mobileService}
            onChange={handleChange}
          />

          <label
            htmlFor="mobileService"
            className="form-check-label"
          >
            I offer mobile services (I travel to customers).
          </label>

        </div>

        {/* DESCRIPTION */}

        <div className="mb-3">
          <label className="form-label fw-bold">
            What Do You Offer?
          </label>

          <textarea
            name="description"
            className="form-control"
            rows="4"
            placeholder="Describe the services your business offers..."
            value={formData.description}
            onChange={handleChange}
            required
          />
        </div>

        {/* RESPONSE MESSAGE */}

        {message && (
          <div
            className={`alert ${isSuccess ? 'alert-success' : 'alert-danger'}`}
            role="alert"
          >
            {message}

            {isSuccess && username && (
              <div className="mt-3">
                <strong>Your login username is:</strong>

                <div className="fs-5 fw-bold mt-1">
                  {username}
                </div>

                <small>
                  Save this username. You will need it together with your
                  password to log in.
                </small>
              </div>
            )}

            {isSuccess && (
              <div className="mt-3">
                <a href="/login" className="btn btn-dark btn-sm">
                  Proceed to Login
                </a>
              </div>
            )}

          </div>
        )}

        {/* SUBMIT BUTTON */}

        <button
          type="submit"
          className="btn btn-dark w-100"
          disabled={isLoading}
        >
          {isLoading ? 'Registering...' : 'Submit Registration'}
        </button>

      </form>

    </div>
  );
}

export default ProviderForm;
