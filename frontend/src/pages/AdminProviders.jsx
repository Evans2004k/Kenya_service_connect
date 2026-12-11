
import React, { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";

function AdminProviders() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [countyFilter, setCountyFilter] = useState("all");
  const [mobileFilter, setMobileFilter] = useState("all");
  const [approvalFilter, setApprovalFilter] = useState("all");
  const [verificationFilter, setVerificationFilter] = useState("all");
  const [accountFilter, setAccountFilter] = useState("all");

  const links = [
    { label: "Overview", path: "/admin-dashboard" },
    { label: "Manage Users", path: "/admin-dashboard/users" },
    { label: "Service Providers", path: "/admin-dashboard/providers" },
    { label: "Subscriptions", path: "/admin-dashboard/subscriptions" },
    { label: "Settings", path: "/admin-dashboard/settings" },
  ];

  useEffect(() => {
    const fetchProviders = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("provider/admin/list/");
        setProviders(response.data);
      } catch (err) {
        console.error("Error fetching providers:", err);

        if (err.response?.status === 401) {
          setError("Authentication failed. Please log in again.");
        } else if (err.response?.status === 403) {
          setError("Administrator access required.");
        } else {
          setError("Unable to load service providers.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProviders();
  }, []);

  const categories = useMemo(
    () =>
      [...new Set(providers.map((p) => p.category).filter(Boolean))].sort(),
    [providers]
  );

  const counties = useMemo(
    () =>
      [...new Set(providers.map((p) => p.county).filter(Boolean))].sort(),
    [providers]
  );

  const filteredProviders = useMemo(() => {
    return providers.filter((provider) => {
      const searchText = search.toLowerCase();

      const matchesSearch = [
        provider.business_name,
        provider.provider_name,
        provider.username,
        provider.email,
        provider.phone,
        provider.category,
        provider.county,
        provider.town,
        provider.location,
      ].some((value) =>
        (value || "").toLowerCase().includes(searchText)
      );

      const matchesCategory =
        categoryFilter === "all" ||
        provider.category === categoryFilter;

      const matchesCounty =
        countyFilter === "all" ||
        provider.county === countyFilter;

      const matchesMobile =
        mobileFilter === "all" ||
        (mobileFilter === "yes" && provider.mobile_service) ||
        (mobileFilter === "no" && !provider.mobile_service);

      const matchesApproval =
        approvalFilter === "all" ||
        (provider.approval_status || "approved") === approvalFilter;

      const matchesVerification =
        verificationFilter === "all" ||
        (verificationFilter === "verified" && provider.is_verified) ||
        (verificationFilter === "unverified" && !provider.is_verified);

      const matchesAccount =
        accountFilter === "all" ||
        (accountFilter === "active" && provider.account_active) ||
        (accountFilter === "inactive" && !provider.account_active);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesCounty &&
        matchesMobile &&
        matchesApproval &&
        matchesVerification &&
        matchesAccount
      );
    });
  }, [
    providers,
    search,
    categoryFilter,
    countyFilter,
    mobileFilter,
    approvalFilter,
    verificationFilter,
    accountFilter,
  ]);

  const pendingCount = providers.filter(
    (p) => p.approval_status === "pending"
  ).length;

  const approvedCount = providers.filter(
    (p) => p.approval_status === "approved"
  ).length;

  const verifiedCount = providers.filter(
    (p) => p.is_verified
  ).length;

  const activeAccountCount = providers.filter(
    (p) => p.account_active
  ).length;

  const getApprovalLabel = (status) => {
    const value = status || "approved";
    return value.charAt(0).toUpperCase() + value.slice(1);
  };

  return (
    <DashboardLayout title="Service Providers" links={links}>
      <div className="admin-providers-page">

        <div className="admin-providers-heading">
          <h2>Service Provider Management</h2>
          <p>
            View provider accounts, approval status and business verification.
          </p>
        </div>

        {/* Summary cards */}
        <div className="admin-providers-summary">
          <div className="admin-providers-stat">
            <h3>{providers.length}</h3>
            <p>Total Providers</p>
          </div>

          <div className="admin-providers-stat">
            <h3>{activeAccountCount}</h3>
            <p>Active Accounts</p>
          </div>

          <div className="admin-providers-stat">
            <h3>{pendingCount}</h3>
            <p>Pending Approval</p>
          </div>

          <div className="admin-providers-stat">
            <h3>{approvedCount}</h3>
            <p>Approved Accounts</p>
          </div>

          <div className="admin-providers-stat">
            <h3>{verifiedCount}</h3>
            <p>Verified Businesses</p>
          </div>

          <div className="admin-providers-stat">
            <h3>
              {providers.reduce(
                (total, p) => total + (p.total_reviews || 0),
                0
              )}
            </h3>
            <p>Total Reviews</p>
          </div>
        </div>

        {/* Search and filters */}
        <div className="admin-providers-filters">
          <input
            type="text"
            placeholder="Search business, provider, email or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={countyFilter}
            onChange={(e) => setCountyFilter(e.target.value)}
          >
            <option value="all">All Counties</option>
            {counties.map((county) => (
              <option key={county} value={county}>
                {county}
              </option>
            ))}
          </select>

          <select
            value={mobileFilter}
            onChange={(e) => setMobileFilter(e.target.value)}
          >
            <option value="all">All Service Types</option>
            <option value="yes">Mobile Service</option>
            <option value="no">Business Location Only</option>
          </select>

          <select
            value={approvalFilter}
            onChange={(e) => setApprovalFilter(e.target.value)}
          >
            <option value="all">All Approval Statuses</option>
            <option value="pending">Pending Approval</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            value={verificationFilter}
            onChange={(e) => setVerificationFilter(e.target.value)}
          >
            <option value="all">All Verification Statuses</option>
            <option value="verified">Verified</option>
            <option value="unverified">Not Verified</option>
          </select>

          <select
            value={accountFilter}
            onChange={(e) => setAccountFilter(e.target.value)}
          >
            <option value="all">All Account Statuses</option>
            <option value="active">Active Accounts</option>
            <option value="inactive">Inactive Accounts</option>
          </select>
        </div>

        {loading && <p>Loading service providers...</p>}

        {error && (
          <p className="admin-providers-error">{error}</p>
        )}

        {!loading && !error && (
          <div className="admin-providers-table-container">
            <table className="admin-providers-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Business Name</th>
                  <th>Provider</th>
                  <th>Category</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>County</th>
                  <th>Town</th>
                  <th>Account</th>
                  <th>Approval</th>
                  <th>Business Verification</th>
                  <th>Mobile Service</th>
                  <th>Rating</th>
                  <th>Reviews</th>
                  <th>Date Registered</th>
                </tr>
              </thead>

              <tbody>
                {filteredProviders.length > 0 ? (
                  filteredProviders.map((provider) => (
                    <tr key={provider.id}>
                      <td>{provider.id}</td>
                      <td>{provider.business_name}</td>
                      <td>{provider.provider_name}</td>
                      <td>{provider.category}</td>
                      <td>{provider.email || "Not provided"}</td>
                      <td>{provider.phone || "Not provided"}</td>
                      <td>{provider.county}</td>
                      <td>{provider.town}</td>

                      <td>
                        {provider.account_active ? "Active" : "Inactive"}
                      </td>

                      <td>
                        {getApprovalLabel(provider.approval_status)}
                      </td>

                      <td>
                        {provider.is_verified ? "Verified" : "Not verified"}
                      </td>

                      <td>
                        {provider.mobile_service ? "Yes" : "No"}
                      </td>

                      <td>{provider.average_rating ?? 0}</td>
                      <td>{provider.total_reviews ?? 0}</td>

                      <td>
                        {provider.created_at
                          ? new Date(provider.created_at).toLocaleDateString()
                          : "Not available"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="15">
                      No service providers match your search or filters.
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

export default AdminProviders;
