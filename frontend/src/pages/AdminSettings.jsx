
import React, { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";
import "../styles/AdminSettings.css";

function AdminSettings() {

  const links = [
    { label: "Overview", path: "/admin-dashboard" },
    { label: "Manage Users", path: "/admin-dashboard/users" },
    { label: "Service Providers", path: "/admin-dashboard/providers" },
    { label: "Subscriptions", path: "/admin-dashboard/subscriptions" },
    { label: "Settings", path: "/admin-dashboard/settings" }
  ];

  const [settings, setSettings] = useState({
    platform_name: "",
    contact_email: "",
    support_phone: "",
    description: "",
    website: "",
    allow_consumer_registration: true,
    allow_provider_registration: true
  });

  const [profile, setProfile] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: ""
  });

  const [password, setPassword] = useState({
    current_password: "",
    new_password: "",
    confirm_password: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Load platform settings and administrator profile
  useEffect(() => {

    const loadSettings = async () => {

      try {

        const [settingsResponse, profileResponse] =
          await Promise.all([
            API.get("accounts/admin/platform-settings/"),
            API.get("accounts/admin/profile/")
          ]);

        setSettings(settingsResponse.data);

        setProfile({
          first_name: profileResponse.data.first_name || "",
          last_name: profileResponse.data.last_name || "",
          email: profileResponse.data.email || "",
          phone: profileResponse.data.phone || ""
        });

      } catch (err) {

        setError(
          err.response?.data?.error ||
          "Unable to load administrator settings."
        );

      } finally {
        setLoading(false);
      }
    };

    loadSettings();

  }, []);

  // Handle platform information and registration controls
  const handleSettingsChange = (e) => {

    const { name, value, type, checked } = e.target;

    setSettings((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  // Save platform settings
  const savePlatformSettings = async (e) => {

    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {

      const response = await API.patch(
        "accounts/admin/platform-settings/",
        settings
      );

      setSettings(response.data.settings);

      setMessage("Platform settings updated successfully.");

    } catch (err) {

      setError(
        err.response?.data?.error ||
        "Failed to update platform settings."
      );

    } finally {
      setSaving(false);
    }
  };

  // Handle administrator profile changes
  const handleProfileChange = (e) => {

    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Save administrator profile
  const saveProfile = async (e) => {

    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {

      await API.patch(
        "accounts/admin/profile/",
        profile
      );

      setMessage("Administrator profile updated successfully.");

    } catch (err) {

      setError(
        err.response?.data?.detail ||
        err.response?.data?.error ||
        "Failed to update administrator profile."
      );

    } finally {
      setSaving(false);
    }
  };

  // Handle password input changes
  const handlePasswordChange = (e) => {

    const { name, value } = e.target;

    setPassword((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Change administrator password
  const changePassword = async (e) => {

    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {

      const response = await API.post(
        "accounts/admin/change-password/",
        password
      );

      // Store the newly generated authentication token
      localStorage.setItem("authToken", response.data.token);

      setPassword({
        current_password: "",
        new_password: "",
        confirm_password: ""
      });

      setMessage(
        "Password changed successfully. Your session has been updated."
      );

    } catch (err) {

      const errors = err.response?.data;

      setError(
        errors?.current_password?.[0] ||
        errors?.new_password?.[0] ||
        errors?.confirm_password?.[0] ||
        errors?.detail ||
        errors?.error ||
        "Failed to change password."
      );

    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Admin Settings" links={links}>
        <p>Loading administrator settings...</p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Admin Settings"
      links={links}
    >

      <div className="admin-settings-page">

        <div className="settings-intro">
          <h2>Platform Settings</h2>
          <p>
            Manage your KenyaConnect platform information,
            registration permissions and administrator account.
          </p>
        </div>

        {message && (
          <div className="settings-message success-message">
            {message}
          </div>
        )}

        {error && (
          <div className="settings-message error-message">
            {error}
          </div>
        )}

        {/* PLATFORM INFORMATION */}

        <section className="settings-card">

          <h3>Platform Information</h3>

          <p className="settings-description">
            Update the general information displayed by KenyaConnect.
          </p>

          <form onSubmit={savePlatformSettings}>

            <div className="settings-form-grid">

              <div className="settings-field">
                <label>Platform Name</label>
                <input
                  type="text"
                  name="platform_name"
                  value={settings.platform_name}
                  onChange={handleSettingsChange}
                  required
                />
              </div>

              <div className="settings-field">
                <label>Contact Email</label>
                <input
                  type="email"
                  name="contact_email"
                  value={settings.contact_email}
                  onChange={handleSettingsChange}
                />
              </div>

              <div className="settings-field">
                <label>Support Phone</label>
                <input
                  type="text"
                  name="support_phone"
                  value={settings.support_phone}
                  onChange={handleSettingsChange}
                />
              </div>

              <div className="settings-field">
                <label>Website</label>
                <input
                  type="url"
                  name="website"
                  value={settings.website}
                  onChange={handleSettingsChange}
                />
              </div>

              <div className="settings-field full-width">
                <label>Platform Description</label>
                <textarea
                  name="description"
                  value={settings.description}
                  onChange={handleSettingsChange}
                  rows="4"
                />
              </div>

            </div>

            <button
              type="submit"
              className="settings-save-btn"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Platform Information"}
            </button>

          </form>

        </section>

        {/* REGISTRATION CONTROLS */}

        <section className="settings-card">

          <h3>Registration Controls</h3>

          <p className="settings-description">
            Control who can create new accounts on KenyaConnect.
          </p>

          <form onSubmit={savePlatformSettings}>

            <div className="registration-setting">

              <div>
                <h4>Consumer Registration</h4>
                <p>
                  Allow new consumers to create accounts.
                </p>
              </div>

              <label className="settings-switch">
                <input
                  type="checkbox"
                  name="allow_consumer_registration"
                  checked={settings.allow_consumer_registration}
                  onChange={handleSettingsChange}
                />
                <span className="switch-slider"></span>
              </label>

            </div>

            <div className="registration-setting">

              <div>
                <h4>Service Provider Registration</h4>
                <p>
                  Allow new service providers to register their businesses.
                </p>
              </div>

              <label className="settings-switch">
                <input
                  type="checkbox"
                  name="allow_provider_registration"
                  checked={settings.allow_provider_registration}
                  onChange={handleSettingsChange}
                />
                <span className="switch-slider"></span>
              </label>

            </div>

            <button
              type="submit"
              className="settings-save-btn"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Registration Settings"}
            </button>

          </form>

        </section>

        {/* ADMINISTRATOR PROFILE */}

        <section className="settings-card">

          <h3>Administrator Profile</h3>

          <p className="settings-description">
            Update your administrator account information.
          </p>

          <form onSubmit={saveProfile}>

            <div className="settings-form-grid">

              <div className="settings-field">
                <label>First Name</label>
                <input
                  type="text"
                  name="first_name"
                  value={profile.first_name}
                  onChange={handleProfileChange}
                />
              </div>

              <div className="settings-field">
                <label>Last Name</label>
                <input
                  type="text"
                  name="last_name"
                  value={profile.last_name}
                  onChange={handleProfileChange}
                />
              </div>

              <div className="settings-field">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleProfileChange}
                />
              </div>

              <div className="settings-field">
                <label>Phone Number</label>
                <input
                  type="text"
                  name="phone"
                  value={profile.phone}
                  onChange={handleProfileChange}
                />
              </div>

            </div>

            <button
              type="submit"
              className="settings-save-btn"
              disabled={saving}
            >
              {saving ? "Saving..." : "Update Profile"}
            </button>

          </form>

        </section>

        {/* ACCOUNT SECURITY */}

        <section className="settings-card">

          <h3>Account Security</h3>

          <p className="settings-description">
            Change your administrator account password.
          </p>

          <form onSubmit={changePassword}>

            <div className="settings-form-grid">

              <div className="settings-field full-width">
                <label>Current Password</label>
                <input
                  type="password"
                  name="current_password"
                  value={password.current_password}
                  onChange={handlePasswordChange}
                  required
                />
              </div>

              <div className="settings-field">
                <label>New Password</label>
                <input
                  type="password"
                  name="new_password"
                  value={password.new_password}
                  onChange={handlePasswordChange}
                  required
                />
              </div>

              <div className="settings-field">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  name="confirm_password"
                  value={password.confirm_password}
                  onChange={handlePasswordChange}
                  required
                />
              </div>

            </div>

            <button
              type="submit"
              className="settings-save-btn"
              disabled={saving}
            >
              {saving ? "Updating..." : "Change Password"}
            </button>

          </form>

        </section>

      </div>

    </DashboardLayout>
  );
}

export default AdminSettings;
