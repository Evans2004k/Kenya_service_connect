
import React, { useState } from 'react';

function ProviderForm() {

  const [formData, setFormData] = useState({
    businessName: '',
    fullName: '',
    phone: '',
    category: '',
    location: '',
    description: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log('Provider Registration:', formData);

    alert('Registration details submitted successfully!');

    setFormData({
      businessName: '',
      fullName: '',
      phone: '',
      category: '',
      location: '',
      description: ''
    });
  };

  return (
    <div className="provider-form-card">

      <h3 className="fw-bold mb-5">
        Tell Us About Your Business
      </h3>

      <form onSubmit={handleSubmit}>

        <div className="mb-3">
          <label className="form-label fw-bold">
            Business Name:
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
        </div>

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

        <div className="mb-3">
          <label className="form-label fw-bold">
            Category:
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
            <option value="Salon and Beauty">Salon and Beauty</option>
            <option value="Transport">Transport</option>
            <option value="Laundry">Laundry</option>
            <option value="Moving Services">Moving Services</option>
            <option value="Tutoring">Tutoring</option>
            <option value="Cleaning">Cleaning</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label fw-bold">
            County, Town or Neighbourhood:
          </label>

          <input
            type="text"
            name="location"
            className="form-control"
            placeholder="e.g. Nairobi, Kileleshwa"
            value={formData.location}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group mb-3">

  <label htmlFor="businessImage">
    Business Profile Image:
  </label>

  <input
    type="file"
    id="businessImage"
    name="businessImage"
    className="form-control"
    accept="image/jpeg,image/png,image/webp"
    required
  />

  <small className="text-muted">
    Upload a business logo or service photograph.
  </small>

</div>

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

        <button
          type="submit"
          className="btn btn-dark w-100"
        >
          Submit Registration
        </button>

      </form>
    </div>
  );
}

export default ProviderForm;
