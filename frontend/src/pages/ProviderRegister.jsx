
import React, { useState } from "react";
import API from "../services/api";

const ProviderRegister = () => {
  const [formData, setFormData] = useState({
    businessName: "",
    fullName: "",
    email: "",
    phone: "",
    password: "",
    category: "",
    county: "",
    town: "",
    location: "",
    description: "",
    mobileService: false,
  });

  const [businessImage, setBusinessImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      if (businessImage) {
        data.append("businessImage", businessImage);
      }

      const response = await API.post(
        "provider/register/",
        data
      );

      setSuccess(true);
      setMessage(
        response.data.message ||
        "Registration submitted. Your account is awaiting admin approval."
      );

      setFormData({
        businessName: "",
        fullName: "",
        email: "",
        phone: "",
        password: "",
        category: "",
        county: "",
        town: "",
        location: "",
        description: "",
        mobileService: false,
      });

      setBusinessImage(null);
    } catch (error) {
      const errors = error.response?.data;

      setMessage(
        errors
          ? JSON.stringify(errors)
          : "Unable to register. Check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="provider-register">
      <h2>Register as a Service Provider</h2>

      <p>
        Register your business on KenyaConnect and connect
        with customers across Kenya.
      </p>

      {message && (
        <div
          role="alert"
          style={{
            padding: "12px",
            marginBottom: "15px",
            color: success ? "green" : "red",
          }}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <label>Business Name</label>
        <input
          name="businessName"
          value={formData.businessName}
          onChange={handleChange}
          required
        />

        <label>Full Name</label>
        <input
          name="fullName"
          value={formData.fullName}
          onChange={handleChange}
          required
        />

        <label>Email Address</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <label>Phone Number</label>
        <input
          type="tel"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          required
        />

        <label>Password</label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          minLength={8}
          required
        />

        
<label>Business Category</label>

<select
  name="category"
  value={formData.category}
  onChange={handleChange}
  required
>
  <option value="">Select business category</option>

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


        <label>County</label>
        <input
          name="county"
          value={formData.county}
          onChange={handleChange}
          required
        />

        <label>Town</label>
        <input
          name="town"
          value={formData.town}
          onChange={handleChange}
          required
        />

        <label>Business Location / Physical Address</label>
        <input
          name="location"
          value={formData.location}
          onChange={handleChange}
        />

        <label>Business Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          required
        />

        <label>Business Image</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) =>
            setBusinessImage(e.target.files[0] || null)
          }
        />

        <label>
          <input
            type="checkbox"
            name="mobileService"
            checked={formData.mobileService}
            onChange={handleChange}
          />
          I offer mobile services
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Register Business"}
        </button>
      </form>
    </div>
  );
};

export default ProviderRegister;
  