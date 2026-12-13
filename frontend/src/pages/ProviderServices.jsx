import React, { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";
import "../styles/providerServices.css";

// Server root (without /api/) used for media files such as uploaded images.
// Example: https://your-backend.onrender.com/api/  ->  https://your-backend.onrender.com
const SERVER_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/"
).replace(/\/api\/?$/, "");

// Build a usable image URL whether the backend returns a full URL or a relative path
const getImageUrl = (path) => {
  if (!path) return "";

  return path.startsWith("http")
    ? path
    : `${SERVER_URL}${path.startsWith("/") ? "" : "/"}${path}`;
};

function ProviderServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    is_active: true,
    service_image: null
  });

  const links = [
    { label: "Overview", path: "/provider-dashboard" },
    { label: "My Business", path: "/provider-dashboard/business" },
    { label: "My Services", path: "/provider-dashboard/services" },
    { label: "Customer Requests", path: "/provider-dashboard/requests" },
    { label: "Reviews & Ratings", path: "/provider-dashboard/reviews" },
    { label: "Subscriptions", path: "/provider-dashboard/subscriptions" },
    { label: "Settings", path: "/provider-dashboard/settings" }
  ];

  // Fetch services belonging to the logged-in provider
  const fetchServices = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("services/");

      setServices(response.data);
    } catch (err) {
      console.error("Services loading error:", err);

      setError(
        err.response?.status === 401
          ? "Your session has expired. Please log in again."
          : "Unable to load your services. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? checked
          : type === "file"
          ? files[0]
          : value
    }));
  };

  // Reset the form
  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      is_active: true,
      service_image: null
    });

    setEditingService(null);
    setShowForm(false);
  };

  // Open the form for adding a service
  const openAddForm = () => {
    resetForm();
    setShowForm(true);
    setSuccess("");
    setError("");
  };

  // Open the form for editing a service
  const openEditForm = (service) => {
    setEditingService(service);

    setFormData({
      name: service.name,
      description: service.description,
      price: service.price,
      is_active: service.is_active,
      service_image: null
    });

    setShowForm(true);
    setSuccess("");
    setError("");
  };

  // Create or update a service
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const data = new FormData();

      data.append("name", formData.name);
      data.append("description", formData.description);
      data.append("price", formData.price);
      data.append("is_active", formData.is_active);

      if (formData.service_image) {
        data.append("service_image", formData.service_image);
      }

      if (editingService) {
        await API.patch(
          `services/${editingService.id}/`,
          data
        );

        setSuccess("Service updated successfully.");
      } else {
        await API.post("services/", data);
        setSuccess("Service added successfully.");
      }

      resetForm();
      await fetchServices();
    } catch (err) {
      console.error("Service submission error:", err);

      const responseData = err.response?.data;

      setError(
        typeof responseData === "object"
          ? JSON.stringify(responseData)
          : "Unable to save the service. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Delete a service
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this service?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await API.delete(`services/${id}/`);

      setSuccess("Service deleted successfully.");

      await fetchServices();
    } catch (err) {
      console.error("Service deletion error:", err);

      setError("Unable to delete this service.");
    }
  };

  // Toggle service active status
  const handleToggleStatus = async (service) => {
    try {
      const data = new FormData();

      data.append("is_active", !service.is_active);

      await API.patch(
        `services/${service.id}/`,
        data
      );

      setSuccess("Service status updated successfully.");

      await fetchServices();
    } catch (err) {
      console.error("Status update error:", err);

      setError("Unable to update service status.");
    }
  };

  return (
    <DashboardLayout title="My Services" links={links}>

      <div className="services-heading">

        <div>
          <h2>My Services</h2>

          <p>
            Manage the services your business offers to customers.
          </p>
        </div>

        <button
          type="button"
          className="service-add-btn"
          onClick={openAddForm}
        >
          + Add New Service
        </button>

      </div>

      {error && (
        <div className="service-alert service-error">
          {error}
        </div>
      )}

      {success && (
        <div className="service-alert service-success">
          {success}
        </div>
      )}

      {showForm && (

        <div className="service-form-panel">

          <h3>
            {editingService ? "Edit Service" : "Add New Service"}
          </h3>

          <form onSubmit={handleSubmit}>

            <div className="service-form-group">
              <label>Service Name</label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. House Plumbing"
                required
                maxLength={150}
              />
            </div>

            <div className="service-form-group">
              <label>Description</label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the service you offer..."
                rows="4"
                required
              />
            </div>

            <div className="service-form-group">
              <label>Price (KSh)</label>

              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="1500"
                min="0"
                step="0.01"
                required
              />
            </div>

            <div className="service-form-group">
              <label>Service Image</label>

              <input
                type="file"
                name="service_image"
                accept="image/*"
                onChange={handleChange}
              />

              {editingService && (
                <small>
                  Leave empty to keep the existing image.
                </small>
              )}
            </div>

            <div className="service-checkbox">
              <input
                type="checkbox"
                id="is_active"
                name="is_active"
                checked={formData.is_active}
                onChange={handleChange}
              />

              <label htmlFor="is_active">
                Active service
              </label>
            </div>

            <div className="service-form-actions">

              <button
                type="submit"
                className="service-save-btn"
                disabled={submitting}
              >
                {submitting
                  ? "Saving..."
                  : editingService
                  ? "Update Service"
                  : "Save Service"}
              </button>

              <button
                type="button"
                className="service-cancel-btn"
                onClick={resetForm}
                disabled={submitting}
              >
                Cancel
              </button>

            </div>

          </form>

        </div>

      )}

      <div className="services-summary">
        <strong>{services.length}</strong>
        <span> Total Services</span>
      </div>

      {loading ? (

        <p>Loading your services...</p>

      ) : services.length === 0 ? (

        <div className="services-empty">

          <h3>No Services Added Yet</h3>

          <p>
            Add your first service to showcase what your business offers.
          </p>

          <button onClick={openAddForm}>
            Add Your First Service
          </button>

        </div>

      ) : (

        <div className="services-grid">

          {services.map((service) => (

            <div className="provider-service-card" key={service.id}>

              {service.service_image ? (
                <img
                  src={getImageUrl(service.service_image)}
                  alt={service.name}
                  className="provider-service-image"
                />
              ) : (
                <div className="service-image-placeholder">
                  No Image
                </div>
              )}

              <div className="provider-service-details">

                <div className="service-card-heading">

                  <h3>{service.name}</h3>

                  <span
                    className={
                      service.is_active
                        ? "service-status active"
                        : "service-status inactive"
                    }
                  >
                    {service.is_active ? "Active" : "Inactive"}
                  </span>

                </div>

                <p>{service.description}</p>

                <h4>
                  KSh {Number(service.price).toLocaleString("en-KE")}
                </h4>

                <div className="service-card-actions">

                  <button
                    className="service-edit-btn"
                    onClick={() => openEditForm(service)}
                  >
                    Edit
                  </button>

                  <button
                    className="service-status-btn"
                    onClick={() => handleToggleStatus(service)}
                  >
                    {service.is_active ? "Deactivate" : "Activate"}
                  </button>

                  <button
                    className="service-delete-btn"
                    onClick={() => handleDelete(service.id)}
                  >
                    Delete
                  </button>

                </div>

              </div>

            </div>

          ))}

        </div>

      )}

    </DashboardLayout>
  );
}

export default ProviderServices;