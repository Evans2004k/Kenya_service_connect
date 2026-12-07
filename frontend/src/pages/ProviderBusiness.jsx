
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";

const initialFormData = {
  business_name: "",
  category: "",
  phone: "",
  county: "",
  town: "",
  location: "",
  description: "",
  mobile_service: false
};

const categories = [
  "Plumbing",
  "Electrical",
  "Hair & beauty",
  "Transport",
  "Cargo & logistics",
  "Laundry",
  "Cleaning",
  "Construction & repair",
  "Automotive",
  "Technology & IT",
  "Catering & events",
  "Tutors",
  "Other Services"
];

function ProviderBusiness() {
  const [business, setBusiness] = useState(null);
  const [formData, setFormData] = useState(initialFormData);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [businessImage, setBusinessImage] = useState(null);

  const links = [
    { label: "Overview", path: "/provider-dashboard" },
    { label: "My Business", path: "/provider-dashboard/business" },
    { label: "My Services", path: "/provider-dashboard/services" },
    { label: "Customer Requests", path: "/provider-dashboard/requests" },
    { label: "Reviews & Ratings", path: "/provider-dashboard/reviews" },
    { label: "Subscriptions", path: "/provider-dashboard/subscriptions" },
    { label: "Settings", path: "/provider-dashboard/settings" }
  ];

  // Retrieve business profile
  const fetchBusiness = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("provider/business/");

      setBusiness(response.data);

      setFormData({
        business_name: response.data.business_name || "",
        category: response.data.category || "",
        phone: response.data.phone || "",
        county: response.data.county || "",
        town: response.data.town || "",
        location: response.data.location || "",
        description: response.data.description || "",
        mobile_service: response.data.mobile_service || false
      });

    } catch (err) {
      console.error("Business profile error:", err);

      if (err.response?.status === 404) {
        setError("Your business profile has not been created yet.");
      } else if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (err.response?.status === 403) {
        setError("You do not have permission to access this business profile.");
      } else {
        setError("Unable to retrieve your business profile. Please try again.");
      }

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusiness();
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  // Enter editing mode
  const handleEdit = () => {
    setSuccess("");
    setError("");
    setBusinessImage(null);
    setEditing(true);
  };

  // Cancel editing
  const handleCancel = () => {
    setFormData({
      business_name: business.business_name || "",
      category: business.category || "",
      phone: business.phone || "",
      county: business.county || "",
      town: business.town || "",
      location: business.location || "",
      description: business.description || "",
      mobile_service: business.mobile_service || false
    });

    setBusinessImage(null);
    setError("");
    setSuccess("");
    setEditing(false);
  };

  // Save updated business profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      setSaving(true);

      const updatedData = new FormData();

      updatedData.append("business_name", formData.business_name);
      updatedData.append("category", formData.category);
      updatedData.append("phone", formData.phone);
      updatedData.append("county", formData.county);
      updatedData.append("town", formData.town);
      updatedData.append("location", formData.location);
      updatedData.append("description", formData.description);
      updatedData.append(
        "mobile_service",
        formData.mobile_service ? "true" : "false"
      );

      if (businessImage) {
        updatedData.append("business_image", businessImage);
      }

      const response = await API.put(
        "provider/business/",
        updatedData,
        {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        }
      );

      setBusiness(response.data);
      setSuccess("Your business profile was updated successfully.");
      setBusinessImage(null);
      setEditing(false);

    } catch (err) {
      console.error("Business update error:", err);

      if (err.response?.data) {
        const errors = err.response.data;
        const firstError = Object.values(errors).flat()[0];

        setError(
          typeof firstError === "string"
            ? firstError
            : "Unable to update your business profile."
        );
      } else {
        setError("Unable to connect to the Django backend.");
      }

    } finally {
      setSaving(false);
    }
  };

  const imageUrl = business?.business_image
    ? new URL(business.business_image, API.defaults.baseURL).href
    : null;

  return (
    <DashboardLayout title="My Business" links={links}>

      <div className="dashboard-panel">

        <h2>My Business Profile</h2>

        {loading && <p>Loading your business profile...</p>}

        {!loading && error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            {success}
          </div>
        )}

        {!loading && business && !editing && (
          <div className="business-profile-details">

            {imageUrl && (
              <div className="mb-4">
                <img
                  src={imageUrl}
                  alt="Business profile"
                  style={{
                    width: "180px",
                    height: "180px",
                    objectFit: "cover",
                    borderRadius: "10px"
                  }}
                />
              </div>
            )}

            <h3>{business.business_name}</h3>

            <p>
              <strong>Category:</strong> {business.category}
            </p>

            <p>
              <strong>Phone:</strong> {business.phone}
            </p>

            <p>
              <strong>County:</strong> {business.county}
            </p>

            <p>
              <strong>Town:</strong> {business.town}
            </p>

            <p>
              <strong>Specific Location:</strong>{" "}
              {business.location || "Not provided"}
            </p>

            <p>
              <strong>Mobile Services:</strong>{" "}
              {business.mobile_service ? "Yes" : "No"}
            </p>

            <div className="mt-3">
              <strong>Business Description:</strong>
              <p>{business.description}</p>
            </div>

            <button
              type="button"
              className="btn btn-dark mt-3 me-2"
              onClick={handleEdit}
            >
              Edit Business Profile
            </button>

            <Link
              to="/provider-dashboard"
              className="btn btn-secondary mt-3"
            >
              Back to Dashboard
            </Link>

          </div>
        )}

        {!loading && business && editing && (
          <form onSubmit={handleSubmit}>

            <div className="mb-3">
              <label className="form-label fw-bold">
                Business Name:
              </label>

              <input
                type="text"
                name="business_name"
                className="form-control"
                value={formData.business_name}
                onChange={handleChange}
                required
              />
            </div>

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

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold">
                Phone Number:
              </label>

              <input
                type="tel"
                name="phone"
                className="form-control"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold">
                County:
              </label>

              <input
                type="text"
                name="county"
                className="form-control"
                value={formData.county}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold">
                Town:
              </label>

              <input
                type="text"
                name="town"
                className="form-control"
                value={formData.town}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold">
                Specific Location / Neighbourhood:
              </label>

              <input
                type="text"
                name="location"
                className="form-control"
                value={formData.location}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold">
                Business Profile Image:
              </label>

              {imageUrl && (
                <div className="mb-2">
                  <img
                    src={imageUrl}
                    alt="Current business profile"
                    style={{
                      width: "150px",
                      height: "150px",
                      objectFit: "cover",
                      borderRadius: "10px"
                    }}
                  />
                </div>
              )}

              <input
                type="file"
                className="form-control"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) =>
                  setBusinessImage(e.target.files[0] || null)
                }
              />

              <small className="text-muted">
                Select a new image only if you want to replace the current one.
              </small>
            </div>

            <div className="form-check mb-3">
              <input
                type="checkbox"
                id="mobile_service"
                name="mobile_service"
                className="form-check-input"
                checked={formData.mobile_service}
                onChange={handleChange}
              />

              <label
                htmlFor="mobile_service"
                className="form-check-label"
              >
                I offer mobile services (I travel to customers).
              </label>
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold">
                Business Description:
              </label>

              <textarea
                name="description"
                className="form-control"
                rows="5"
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-dark me-2"
              disabled={saving}
            >
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleCancel}
              disabled={saving}
            >
              Cancel
            </button>

          </form>
        )}

      </div>

    </DashboardLayout>
  );
}

export default ProviderBusiness;
