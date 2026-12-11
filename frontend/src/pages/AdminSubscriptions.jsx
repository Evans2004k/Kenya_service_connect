
import React, { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";
import "../styles/AdminSubscriptions.css";

function AdminSubscriptions() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [providers, setProviders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const [showGrantForm, setShowGrantForm] = useState(false);
  const [providerId, setProviderId] = useState("");
  const [grantReason, setGrantReason] = useState("");
  const [granting, setGranting] = useState(false);

  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [revokeReason, setRevokeReason] = useState("");
  const [revoking, setRevoking] = useState(false);

  const links = [
    { label: "Overview", path: "/admin-dashboard" },
    { label: "Manage Users", path: "/admin-dashboard/users" },
    { label: "Service Providers", path: "/admin-dashboard/providers" },
    { label: "Subscriptions", path: "/admin-dashboard/subscriptions" },
    { label: "Settings", path: "/admin-dashboard/settings" },
  ];

  // Fetch subscription and provider data
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      // Fetch subscriptions and providers independently
      const subscriptionResponse = await API.get(
        "subscriptions/admin/list/"
      );

      console.log(
        "SUBSCRIPTION API RESPONSE:",
        subscriptionResponse.data
      );

      setSubscriptions(
        subscriptionResponse.data.subscriptions || []
      );

      // Provider request should not prevent subscriptions from loading
      try {
        const providerResponse = await API.get(
          "provider/admin/list/"
        );

        console.log(
          "PROVIDER API RESPONSE:",
          providerResponse.data
        );

        setProviders(
          Array.isArray(providerResponse.data)
            ? providerResponse.data
            : providerResponse.data.providers || []
        );
      } catch (providerError) {
        console.error(
          "PROVIDER API ERROR:",
          providerError.response?.data || providerError.message
        );

        setProviders([]);
      }

    } catch (err) {
      console.error("SUBSCRIPTION PAGE ERROR:", err);
      console.error("ERROR RESPONSE:", err.response?.data);
      console.error("ERROR STATUS:", err.response?.status);

      if (err.response?.status === 401) {
        setError("Authentication failed. Please log in again.");
      } else if (err.response?.status === 403) {
        setError("Administrator access required.");
      } else {
        setError(
          err.response?.data?.detail ||
          err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Unable to load subscription information."
        );
      }

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter((subscription) => {
      const searchText = search.toLowerCase();

      const matchesSearch = [
        subscription.business_name,
        subscription.provider_id?.toString(),
        subscription.provider_user_id?.toString(),
        subscription.granted_by,
        subscription.grant_reason,
        subscription.mpesa_receipt_number,
      ].some((value) =>
        String(value || "").toLowerCase().includes(searchText)
      );

      const matchesStatus =
        statusFilter === "all" ||
        subscription.status === statusFilter;

      const matchesType =
        typeFilter === "all" ||
        subscription.subscription_type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [subscriptions, search, statusFilter, typeFilter]);

  const activeCount = subscriptions.filter(
    (item) => item.status === "active"
  ).length;

  const pendingCount = subscriptions.filter(
    (item) => item.status === "pending"
  ).length;

  const expiredCount = subscriptions.filter(
    (item) =>
      item.status === "depleted" || item.status === "expired"
  ).length;

  const complimentaryCount = subscriptions.filter(
    (item) => item.subscription_type === "admin_grant"
  ).length;

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(`${date}T00:00:00`).toLocaleDateString();
  };

  const handleGrant = async (e) => {
    e.preventDefault();

    if (!providerId || !grantReason.trim()) {
      setError("Select a provider and enter a reason for the grant.");
      return;
    }

    try {
      setGranting(true);
      setError("");
      setSuccess("");

      const response = await API.post(
        "subscriptions/admin/grant/",
        {
          provider_id: Number(providerId),
          reason: grantReason.trim(),
        }
      );

      setSuccess(
        response.data.message ||
        "Complimentary subscription granted successfully."
      );

      setProviderId("");
      setGrantReason("");
      setShowGrantForm(false);

      await fetchData();

    } catch (err) {
      console.error("Error granting subscription:", err);

      setError(
        err.response?.data?.error ||
        "Unable to grant the complimentary subscription."
      );

    } finally {
      setGranting(false);
    }
  };

  const handleRevoke = async (e) => {
    e.preventDefault();

    if (!selectedSubscription || !revokeReason.trim()) {
      setError("Enter a reason for revoking this subscription.");
      return;
    }

    try {
      setRevoking(true);
      setError("");
      setSuccess("");

      const response = await API.post(
        `subscriptions/admin/revoke/${selectedSubscription.id}/`,
        {
          reason: revokeReason.trim(),
        }
      );

      setSuccess(
        response.data.message ||
        "Subscription revoked successfully."
      );

      setSelectedSubscription(null);
      setRevokeReason("");

      await fetchData();

    } catch (err) {
      console.error("Error revoking subscription:", err);

      setError(
        err.response?.data?.error ||
        "Unable to revoke this subscription."
      );

    } finally {
      setRevoking(false);
    }
  };

  return (
    <DashboardLayout title="Subscriptions" links={links}>
      <div className="admin-subscriptions-page">

        <div className="admin-subscriptions-heading">
          <div>
            <h2>Subscription Management</h2>
            <p>
              Monitor provider subscriptions and manage complimentary access.
            </p>
          </div>

          <button
            className="subscription-primary-button"
            onClick={() => {
              setShowGrantForm(!showGrantForm);
              setError("");
              setSuccess("");
            }}
          >
            {showGrantForm ? "Close Form" : "Grant Free Access"}
          </button>
        </div>

        {error && (
          <div className="subscription-message subscription-error">
            {error}
          </div>
        )}

        {success && (
          <div className="subscription-message subscription-success">
            {success}
          </div>
        )}

        <div className="subscription-summary">
          <div className="subscription-stat">
            <h3>{subscriptions.length}</h3>
            <p>Total Subscriptions</p>
          </div>

          <div className="subscription-stat">
            <h3>{activeCount}</h3>
            <p>Active Subscriptions</p>
          </div>

          <div className="subscription-stat">
            <h3>{pendingCount}</h3>
            <p>Pending Payments</p>
          </div>

          <div className="subscription-stat">
            <h3>{expiredCount}</h3>
            <p>Expired Subscriptions</p>
          </div>

          <div className="subscription-stat">
            <h3>{complimentaryCount}</h3>
            <p>Administrator Grants</p>
          </div>
        </div>

        {showGrantForm && (
          <form className="subscription-form" onSubmit={handleGrant}>
            <h3>Grant Complimentary Subscription</h3>

            <p>
              This gives the selected provider 30 days of subscription access
              without an M-Pesa payment.
            </p>

            <label htmlFor="grant-provider">
              Select Service Provider
            </label>

            <select
              id="grant-provider"
              value={providerId}
              onChange={(e) => setProviderId(e.target.value)}
              required
            >
              <option value="">Choose a provider</option>

              {providers.map((provider) => (
                <option key={provider.id} value={provider.id}>
                  {provider.business_name} (ID: {provider.id})
                </option>
              ))}
            </select>

            <label htmlFor="grant-reason">
              Reason for Complimentary Access
            </label>

            <textarea
              id="grant-reason"
              value={grantReason}
              onChange={(e) => setGrantReason(e.target.value)}
              placeholder="Explain why this provider is receiving free access..."
              rows="4"
              required
            />

            <button
              type="submit"
              className="subscription-primary-button"
              disabled={granting}
            >
              {granting ? "Granting..." : "Confirm Free Access"}
            </button>
          </form>
        )}

        {selectedSubscription && (
          <form
            className="subscription-form revoke-form"
            onSubmit={handleRevoke}
          >
            <h3>Revoke Subscription</h3>

            <p>
              Revoke subscription #{selectedSubscription.id} for{" "}
              <strong>{selectedSubscription.business_name}</strong>.
            </p>

            <label htmlFor="revoke-reason">
              Reason for Revocation
            </label>

            <textarea
              id="revoke-reason"
              value={revokeReason}
              onChange={(e) => setRevokeReason(e.target.value)}
              placeholder="Enter the reason for revocation..."
              rows="3"
              required
            />

            <div className="subscription-form-actions">
              <button
                type="submit"
                className="subscription-danger-button"
                disabled={revoking}
              >
                {revoking ? "Revoking..." : "Confirm Revocation"}
              </button>

              <button
                type="button"
                className="subscription-secondary-button"
                onClick={() => {
                  setSelectedSubscription(null);
                  setRevokeReason("");
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="subscription-filters">
          <input
            type="text"
            placeholder="Search business, provider ID or grant reason..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="scheduled">Scheduled</option>
            <option value="pending">Pending</option>
            <option value="depleted">Expired</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">All Subscription Types</option>
            <option value="mpesa">M-Pesa Payment</option>
            <option value="admin_grant">Administrator Grant</option>
          </select>

          <button
            className="subscription-secondary-button"
            onClick={fetchData}
            disabled={loading}
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="subscription-loading">
            Loading subscription records...
          </p>
        ) : (
          <div className="subscription-table-container">
            <table className="subscription-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Business</th>
                  <th>Provider ID</th>
                  <th>Amount (KSh)</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Granted By</th>
                  <th>Grant Reason</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredSubscriptions.length > 0 ? (
                  filteredSubscriptions.map((subscription) => (
                    <tr key={subscription.id}>
                      <td>{subscription.id}</td>

                      <td>{subscription.business_name || "Unknown"}</td>

                      <td>{subscription.provider_id}</td>

                      <td>
                        {Number(subscription.amount || 0).toLocaleString(
                          "en-KE",
                          { minimumFractionDigits: 2 }
                        )}
                      </td>

                      <td>
                        {subscription.subscription_type === "admin_grant"
                          ? "Admin Grant"
                          : "M-Pesa"}
                      </td>

                      <td>
                        <span
                          className={`subscription-status status-${subscription.status}`}
                        >
                          {subscription.status}
                        </span>
                      </td>

                      <td>{formatDate(subscription.start_date)}</td>

                      <td>{formatDate(subscription.end_date)}</td>

                      <td>{subscription.granted_by || "—"}</td>

                      <td className="subscription-reason">
                        {subscription.grant_reason || "—"}
                      </td>

                      <td>
                        {subscription.status === "active" ||
                        subscription.status === "scheduled" ? (
                          <button
                            className="subscription-danger-button"
                            onClick={() => {
                              setSelectedSubscription(subscription);
                              setRevokeReason("");
                              setError("");
                              setSuccess("");
                            }}
                          >
                            Revoke
                          </button>
                        ) : (
                          <span className="subscription-no-action">—</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="11" className="subscription-empty">
                      No subscriptions match your search or filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}

export default AdminSubscriptions;