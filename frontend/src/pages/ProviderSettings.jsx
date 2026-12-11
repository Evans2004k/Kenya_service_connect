
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";
import { logoutUser } from "../services/authService";

const dashboardLinks = [
  { label: "Overview", path: "/provider-dashboard" },
  { label: "My Business", path: "/provider-dashboard/business" },
  { label: "My Services", path: "/provider-dashboard/services" },
  { label: "Customer Requests", path: "/provider-dashboard/requests" },
  { label: "Reviews & Ratings", path: "/provider-dashboard/reviews" },
  { label: "Subscriptions", path: "/provider-dashboard/subscriptions" },
  { label: "Settings", path: "/provider-dashboard/settings" }
];

const initialAccount = {
  username: "",
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  county: "",
  town: ""
};

const initialBusiness = {
  business_name: "",
  category: "",
  phone: "",
  county: "",
  town: "",
  location: "",
  description: "",
  mobile_service: false
};

const initialNotifications = {
  booking_notifications: true,
  review_notifications: true,
  subscription_notifications: true,
  platform_announcements: true
};

function ProviderSettings() {
  const navigate = useNavigate();

  const [account, setAccount] = useState(initialAccount);
  const [business, setBusiness] = useState(initialBusiness);
  const [notifications, setNotifications] = useState(initialNotifications);

  const [loading, setLoading] = useState(true);
  const [accountSaving, setAccountSaving] = useState(false);
  const [businessSaving, setBusinessSaving] = useState(false);
  const [notificationsSaving, setNotificationsSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [accountMessage, setAccountMessage] = useState("");
  const [businessMessage, setBusinessMessage] = useState("");
  const [notificationMessage, setNotificationMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  const [accountError, setAccountError] = useState("");
  const [businessError, setBusinessError] = useState("");
  const [notificationError, setNotificationError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [passwordData, setPasswordData] = useState({
    current_password: "",
    new_password: "",
    confirm_password: ""
  });

  // Load account, business and notification settings.
  const fetchSettings = async () => {
    setLoading(true);
    setAccountError("");
    setBusinessError("");
    setNotificationError("");

    const results = await Promise.allSettled([
      API.get("accounts/profile/"),
      API.get("provider/business/"),
      API.get("accounts/provider/notification-preferences/")
    ]);

    if (results[0].status === "fulfilled") {
      setAccount({
        ...initialAccount,
        ...results[0].value.data
      });
    } else {
      setAccountError("Unable to load your account information.");
    }

    if (results[1].status === "fulfilled") {
      setBusiness({
        ...initialBusiness,
        ...results[1].value.data
      });
    } else {
      setBusinessError("Unable to load your business profile.");
    }

    if (results[2].status === "fulfilled") {
      setNotifications({
        ...initialNotifications,
        ...results[2].value.data
      });
    } else {
      setNotificationError("Unable to load notification preferences.");
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Update account form fields.
  const handleAccountChange = (e) => {
    const { name, value } = e.target;

    setAccount((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Save account information.
  const handleAccountSubmit = async (e) => {
    e.preventDefault();
    setAccountSaving(true);
    setAccountError("");
    setAccountMessage("");

    try {
      const response = await API.put("accounts/profile/", {
        first_name: account.first_name,
        last_name: account.last_name,
        email: account.email,
        phone: account.phone,
        county: account.county,
        town: account.town
      });

      setAccount((previous) => ({
        ...previous,
        ...response.data
      }));

      setAccountMessage("Account information updated successfully.");
    } catch (err) {
      console.error("Account settings error:", err);
      setAccountError(
        err.response?.data?.detail ||
        "Unable to update account information. Please check your details."
      );
    } finally {
      setAccountSaving(false);
    }
  };

  // Update business form fields.
  const handleBusinessChange = (e) => {
    const { name, value, type, checked } = e.target;

    setBusiness((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  // Save business profile information.
  const handleBusinessSubmit = async (e) => {
    e.preventDefault();
    setBusinessSaving(true);
    setBusinessError("");
    setBusinessMessage("");

    try {
      const response = await API.put("provider/business/", business);

      setBusiness((previous) => ({
        ...previous,
        ...response.data
      }));

      setBusinessMessage("Business profile updated successfully.");
    } catch (err) {
      console.error("Business settings error:", err);

      const data = err.response?.data;
      const firstError = data
        ? Object.values(data).flat()[0]
        : null;

      setBusinessError(
        typeof firstError === "string"
          ? firstError
          : "Unable to update your business profile."
      );
    } finally {
      setBusinessSaving(false);
    }
  };

  // Update notification preferences.
  const handleNotificationChange = async (name, checked) => {
    const updatedPreferences = {
      ...notifications,
      [name]: checked
    };

    setNotifications(updatedPreferences);
    setNotificationError("");
    setNotificationMessage("");
    setNotificationsSaving(true);

    try {
      const response = await API.put(
        "accounts/provider/notification-preferences/",
        updatedPreferences
      );

      setNotifications({
        ...initialNotifications,
        ...response.data
      });

      setNotificationMessage("Notification preferences saved.");
    } catch (err) {
      console.error("Notification settings error:", err);

      // Restore the previous setting if saving fails.
      setNotifications((previous) => ({
        ...previous,
        [name]: !checked
      }));

      setNotificationError(
        "Unable to save notification preferences. Please try again."
      );
    } finally {
      setNotificationsSaving(false);
    }
  };

  // Update password form fields.
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Change provider password.
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordSaving(true);
    setPasswordError("");
    setPasswordMessage("");

    if (passwordData.new_password !== passwordData.confirm_password) {
      setPasswordError("The new passwords do not match.");
      setPasswordSaving(false);
      return;
    }

    try {
      const response = await API.post(
        "accounts/provider/change-password/",
        passwordData
      );

      setPasswordMessage(
        response.data.message || "Password changed successfully."
      );

      setPasswordData({
        current_password: "",
        new_password: "",
        confirm_password: ""
      });
    } catch (err) {
      console.error("Password change error:", err);

      const data = err.response?.data;
      const firstError = data
        ? Object.values(data).flat()[0]
        : null;

      setPasswordError(
        typeof firstError === "string"
          ? firstError
          : "Unable to change your password. Check your current password and try again."
      );
    } finally {
      setPasswordSaving(false);
    }
  };

  // Log out the provider.
  const handleLogout = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to log out of KenyaConnect?"
    );

    if (!confirmed) return;

    setLoggingOut(true);

    try {
      await logoutUser();
    } catch (err) {
      console.error("Logout request error:", err);
    } finally {
      // logoutUser removes the local authentication token.
      navigate("/login", { replace: true });
    }
  };

  return (
    <DashboardLayout title="Provider Settings" links={dashboardLinks}>
      <div className="provider-settings-page">
        <div className="settings-intro">
          <h2>Account Settings</h2>
          <p>
            Manage your personal information, business profile,
            security and notification preferences.
          </p>
        </div>

        {loading && (
          <div className="dashboard-panel">
            <p>Loading your settings...</p>
          </div>
        )}

        {!loading && (
          <>
            {/* ACCOUNT SETTINGS */}
            <section className="dashboard-panel settings-section">
              <h2>Personal Account Information</h2>
              <p className="settings-description">
                Update the personal information associated with your account.
              </p>

              {accountError && (
                <div className="alert alert-danger">{accountError}</div>
              )}

              {accountMessage && (
                <div className="alert alert-success">{accountMessage}</div>
              )}

              <form onSubmit={handleAccountSubmit}>
                <div className="settings-form-grid">
                  <div>
                    <label className="form-label">Username</label>
                    <input
                      className="form-control"
                      value={account.username}
                      readOnly
                    />
                    <small className="text-muted">
                      Your username cannot be changed here.
                    </small>
                  </div>

                  <div>
                    <label className="form-label">First Name</label>
                    <input
                      className="form-control"
                      name="first_name"
                      value={account.first_name}
                      onChange={handleAccountChange}
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label">Last Name</label>
                    <input
                      className="form-control"
                      name="last_name"
                      value={account.last_name}
                      onChange={handleAccountChange}
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label">Email Address</label>
                    <input
                      type="email"
                      className="form-control"
                      name="email"
                      value={account.email}
                      onChange={handleAccountChange}
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label">Phone Number</label>
                    <input
                      type="tel"
                      className="form-control"
                      name="phone"
                      value={account.phone}
                      onChange={handleAccountChange}
                    />
                  </div>

                  <div>
                    <label className="form-label">County</label>
                    <input
                      className="form-control"
                      name="county"
                      value={account.county}
                      onChange={handleAccountChange}
                    />
                  </div>

                  <div>
                    <label className="form-label">Town</label>
                    <input
                      className="form-control"
                      name="town"
                      value={account.town}
                      onChange={handleAccountChange}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-dark mt-3"
                  disabled={accountSaving}
                >
                  {accountSaving ? "Saving..." : "Save Account Changes"}
                </button>
              </form>
            </section>

            {/* BUSINESS PROFILE SETTINGS */}
            <section className="dashboard-panel settings-section">
              <h2>Business Profile Settings</h2>
              <p className="settings-description">
                Keep your public business information accurate and up to date.
              </p>

              {businessError && (
                <div className="alert alert-danger">{businessError}</div>
              )}

              {businessMessage && (
                <div className="alert alert-success">{businessMessage}</div>
              )}

              <form onSubmit={handleBusinessSubmit}>
                <div className="settings-form-grid">
                  <div>
                    <label className="form-label">Business Name</label>
                    <input
                      className="form-control"
                      name="business_name"
                      value={business.business_name}
                      onChange={handleBusinessChange}
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label">Business Category</label>
                    <input
                      className="form-control"
                      name="category"
                      value={business.category}
                      onChange={handleBusinessChange}
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label">Business Phone</label>
                    <input
                      type="tel"
                      className="form-control"
                      name="phone"
                      value={business.phone}
                      onChange={handleBusinessChange}
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label">County</label>
                    <input
                      className="form-control"
                      name="county"
                      value={business.county}
                      onChange={handleBusinessChange}
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label">Town</label>
                    <input
                      className="form-control"
                      name="town"
                      value={business.town}
                      onChange={handleBusinessChange}
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label">Specific Location</label>
                    <input
                      className="form-control"
                      name="location"
                      value={business.location}
                      onChange={handleBusinessChange}
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <label className="form-label">Business Description</label>
                  <textarea
                    className="form-control"
                    name="description"
                    rows="4"
                    value={business.description}
                    onChange={handleBusinessChange}
                    required
                  />
                </div>

                <div className="form-check mt-3">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="settings-mobile-service"
                    name="mobile_service"
                    checked={Boolean(business.mobile_service)}
                    onChange={handleBusinessChange}
                  />
                  <label
                    className="form-check-label"
                    htmlFor="settings-mobile-service"
                  >
                    I offer mobile services and can travel to customers.
                  </label>
                </div>

                <button
                  type="submit"
                  className="btn btn-dark mt-3"
                  disabled={businessSaving}
                >
                  {businessSaving ? "Saving..." : "Save Business Changes"}
                </button>
              </form>

              <p className="settings-note">
                To change your business profile image, use the My Business page.
              </p>
            </section>

            {/* CHANGE PASSWORD */}
            <section className="dashboard-panel settings-section">
              <h2>Change Password</h2>
              <p className="settings-description">
                Use a strong password that you do not use on other websites.
              </p>

              {passwordError && (
                <div className="alert alert-danger">{passwordError}</div>
              )}

              {passwordMessage && (
                <div className="alert alert-success">{passwordMessage}</div>
              )}

              <form onSubmit={handlePasswordSubmit}>
                <div className="settings-password-fields">
                  <div className="mb-3">
                    <label className="form-label">Current Password</label>
                    <input
                      type="password"
                      className="form-control"
                      name="current_password"
                      value={passwordData.current_password}
                      onChange={handlePasswordChange}
                      autoComplete="current-password"
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">New Password</label>
                    <input
                      type="password"
                      className="form-control"
                      name="new_password"
                      value={passwordData.new_password}
                      onChange={handlePasswordChange}
                      autoComplete="new-password"
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Confirm New Password</label>
                    <input
                      type="password"
                      className="form-control"
                      name="confirm_password"
                      value={passwordData.confirm_password}
                      onChange={handlePasswordChange}
                      autoComplete="new-password"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-dark"
                  disabled={passwordSaving}
                >
                  {passwordSaving ? "Changing Password..." : "Change Password"}
                </button>
              </form>
            </section>

            {/* NOTIFICATION SETTINGS */}
            <section className="dashboard-panel settings-section">
              <h2>Notification Settings</h2>
              <p className="settings-description">
                Choose the updates you want to receive from KenyaConnect.
              </p>

              {notificationError && (
                <div className="alert alert-danger">
                  {notificationError}
                </div>
              )}

              {notificationMessage && (
                <div className="alert alert-success">
                  {notificationMessage}
                </div>
              )}

              <div className="notification-options">
                {[
                  {
                    name: "booking_notifications",
                    title: "Booking Notifications",
                    description: "Updates when customers make service bookings."
                  },
                  {
                    name: "review_notifications",
                    title: "Review Notifications",
                    description: "Updates when customers submit reviews."
                  },
                  {
                    name: "subscription_notifications",
                    title: "Subscription Notifications",
                    description: "Updates about your provider subscription."
                  },
                  {
                    name: "platform_announcements",
                    title: "Platform Announcements",
                    description: "Important KenyaConnect news and announcements."
                  }
                ].map((item) => (
                  <div className="notification-option" key={item.name}>
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.description}</p>
                    </div>

                    <label className="settings-switch">
                      <input
                        type="checkbox"
                        checked={Boolean(notifications[item.name])}
                        onChange={(e) =>
                          handleNotificationChange(item.name, e.target.checked)
                        }
                        disabled={notificationsSaving}
                      />
                      <span className="settings-switch-slider"></span>
                    </label>
                  </div>
                ))}
              </div>

              {notificationsSaving && (
                <small className="text-muted">
                  Saving notification preferences...
                </small>
              )}
            </section>

            {/* ACCOUNT MANAGEMENT */}
            <section className="dashboard-panel settings-section account-management">
              <h2>Account Management</h2>
              <p className="settings-description">
                Manage your KenyaConnect session and account access.
              </p>

              <div className="account-management-action">
                <div>
                  <strong>Log Out</strong>
                  <p>
                    Sign out of your provider account on this device.
                  </p>
                </div>

                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleLogout}
                  disabled={loggingOut}
                >
                  {loggingOut ? "Logging Out..." : "Log Out"}
                </button>
              </div>
            </section>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

export default ProviderSettings;
