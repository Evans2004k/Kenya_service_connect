
import React, { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";

function ConsumerProfile() {
  const [profile, setProfile] = useState({
    username: "",
    first_name: "",
    last_name: "",
    email: "",
    role: "",
    phone: "",
    county: "",
    town: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const links = [
    { label: "Overview", path: "/consumer-dashboard" },
    { label: "Explore Services", path: "/services" },
    { label: "Service Providers", path: "/service-providers" },
    { label: "My Reviews", path: "/consumer-dashboard/reviews" },
    { label: "My Profile", path: "/consumer-dashboard/profile" },
  ];

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await API.get("accounts/profile/");
        setProfile(response.data);
      } catch (err) {
        console.error("Profile loading error:", err);
        setError(
          err.response?.status === 401
            ? "Your session has expired. Please log in again."
            : "Unable to load your profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const response = await API.patch("accounts/profile/", {
        first_name: profile.first_name,
        last_name: profile.last_name,
        email: profile.email,
        phone: profile.phone,
        county: profile.county,
        town: profile.town,
      });

      setProfile(response.data);
      setMessage("Profile updated successfully.");
    } catch (err) {
      console.error("Profile update error:", err);

      const serverError = err.response?.data;
      setError(
        typeof serverError === "object"
          ? Object.values(serverError).flat().join(" ")
          : "Unable to update your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="My Profile" links={links}>
      <div className="dashboard-welcome">
        <h2>Personal Information</h2>
        <p>View and update your KenyaConnect account details.</p>
      </div>

      {loading ? (
        <p>Loading your profile...</p>
      ) : (
        <div className="dashboard-panel">
          {message && (
            <div className="alert alert-success">{message}</div>
          )}

          {error && (
            <div className="alert alert-danger">{error}</div>
          )}

          <form onSubmit={handleSubmit}>
            <h4 className="mb-3">Account Information</h4>

            <div className="mb-3">
              <label className="form-label">Username</label>
              <input
                type="text"
                className="form-control"
                value={profile.username || ""}
                readOnly
              />
              <small className="text-muted">
                Your username cannot be changed here.
              </small>
            </div>

            <div className="mb-3">
              <label className="form-label">First Name</label>
              <input
                type="text"
                name="first_name"
                className="form-control"
                value={profile.first_name || ""}
                onChange={handleChange}
                placeholder="Enter your first name"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Last Name</label>
              <input
                type="text"
                name="last_name"
                className="form-control"
                value={profile.last_name || ""}
                onChange={handleChange}
                placeholder="Enter your last name"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                name="email"
                className="form-control"
                value={profile.email || ""}
                onChange={handleChange}
                placeholder="Enter your email address"
              />
            </div>

            <hr />

            <h4 className="mb-3">Contact and Location</h4>

            <div className="mb-3">
              <label className="form-label">Account Role</label>
              <input
                type="text"
                className="form-control"
                value={profile.role || ""}
                readOnly
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Phone Number</label>
              <input
                type="tel"
                name="phone"
                className="form-control"
                value={profile.phone || ""}
                onChange={handleChange}
                placeholder="Enter your phone number"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">County</label>
              <input
                type="text"
                name="county"
                className="form-control"
                value={profile.county || ""}
                onChange={handleChange}
                placeholder="Enter your county"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Town</label>
              <input
                type="text"
                name="town"
                className="form-control"
                value={profile.town || ""}
                onChange={handleChange}
                placeholder="Enter your town"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}

export default ConsumerProfile;
