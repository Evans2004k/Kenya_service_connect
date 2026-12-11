
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";

import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const [processingUserId, setProcessingUserId] = useState(null);
  const [processingVerificationId, setProcessingVerificationId] = useState(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [approvalFilter, setApprovalFilter] = useState("all");

  const links = [
    { label: "Overview", path: "/admin-dashboard" },
    { label: "Manage Users", path: "/admin-dashboard/users" },
    { label: "Service Providers", path: "/admin-dashboard/providers" },
    { label: "Subscriptions", path: "/admin-dashboard/subscriptions" },
    { label: "Settings", path: "/admin-dashboard/settings" },
  ];

  // Fetch registered users.
  const fetchUsers = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) {
        setLoading(true);
      }

      setError("");

      const response = await API.get("accounts/admin/users/");

      setUsers(response.data);
    } catch (err) {
      console.error("Error fetching users:", err);

      if (err.response?.status === 401) {
        setError("Authentication failed. Please log in again.");
      } else if (err.response?.status === 403) {
        setError("You do not have administrator access.");
      } else {
        setError("Unable to load users. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Approve or reject an account.
  const handleApproval = async (userId, action) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${action} this account?`
    );

    if (!confirmed) return;

    try {
      setProcessingUserId(userId);
      setActionMessage("");
      setError("");

      const response = await API.post(
        `accounts/admin/users/${userId}/approval/`,
        { action }
      );

      setActionMessage(
        response.data.message ||
          `Account ${action === "approve" ? "approved" : "rejected"} successfully.`
      );

      await fetchUsers(false);
    } catch (err) {
      console.error(`Error ${action}ing account:`, err);

      const errorData = err.response?.data;

      setError(
        errorData?.error ||
        `Unable to ${action} this account. Please try again.`
      );
    } finally {
      setProcessingUserId(null);
    }
  };

  // Verify or revoke a provider's business verification.
  const handleBusinessVerification = async (
    user,
    action
  ) => {
    const businessProfileId = user.business_profile_id;

    if (!businessProfileId) {
      setError(
        "This provider does not have a registered business profile."
      );
      return;
    }

    const actionText =
      action === "approve"
        ? "verify this provider's business"
        : "revoke this provider's business verification";

    const confirmed = window.confirm(
      `Are you sure you want to ${actionText}?`
    );

    if (!confirmed) return;

    try {
      setProcessingVerificationId(user.id);
      setActionMessage("");
      setError("");

      const response = await API.post(
        `provider/admin/verify/${businessProfileId}/`,
        { action }
      );

      setActionMessage(
        response.data.message ||
          `Business verification ${action === "approve" ? "approved" : "revoked"} successfully.`
      );

      await fetchUsers(false);
    } catch (err) {
      console.error("Business verification error:", err);

      const errorData = err.response?.data;

      setError(
        errorData?.error ||
        "Unable to update business verification. Please try again."
      );
    } finally {
      setProcessingVerificationId(null);
    }
  };

  // Filter users.
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const fullName =
        `${user.first_name || ""} ${user.last_name || ""}`.trim();

      const searchText = search.toLowerCase();

      const matchesSearch = [
        fullName,
        user.username,
        user.email,
        user.phone,
      ].some((value) =>
        (value || "").toLowerCase().includes(searchText)
      );

      const matchesRole =
        roleFilter === "all" || user.role === roleFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && user.is_active) ||
        (statusFilter === "inactive" && !user.is_active);

      const approvalStatus =
        user.approval_status || "approved";

      const matchesApproval =
        approvalFilter === "all" ||
        approvalStatus === approvalFilter;

      return (
        matchesSearch &&
        matchesRole &&
        matchesStatus &&
        matchesApproval
      );
    });
  }, [
    users,
    search,
    roleFilter,
    statusFilter,
    approvalFilter,
  ]);

  const pendingUsers = users.filter(
    (user) => user.approval_status === "pending"
  ).length;

  const approvedUsers = users.filter(
    (user) => user.approval_status === "approved"
  ).length;

  const rejectedUsers = users.filter(
    (user) => user.approval_status === "rejected"
  ).length;

  const getApprovalClass = (approvalStatus) => {
    switch (approvalStatus) {
      case "approved":
        return "approval-status-approved";

      case "rejected":
        return "approval-status-rejected";

      default:
        return "approval-status-pending";
    }
  };

  const formatStatus = (value) => {
    if (!value) return "Unassigned";

    return value.charAt(0).toUpperCase() + value.slice(1);
  };

  return (
    <DashboardLayout title="Manage Users" links={links}>
      <div className="admin-users-page">

        <div className="admin-users-heading">
          <h2>User Management</h2>
          <p>
            View, approve, reject and manage registered
            KenyaConnect users and provider verification.
          </p>
        </div>

        {/* Summary cards */}
        <div className="admin-users-summary">

          <div className="admin-users-stat">
            <h3>{users.length}</h3>
            <p>Total Registered Users</p>
          </div>

          <div className="admin-users-stat">
            <h3>
              {users.filter((user) => user.is_active).length}
            </h3>
            <p>Active Users</p>
          </div>

          <div className="admin-users-stat">
            <h3>
              {users.filter((user) => !user.is_active).length}
            </h3>
            <p>Inactive Users</p>
          </div>

          <div className="admin-users-stat">
            <h3>{pendingUsers}</h3>
            <p>Pending Approvals</p>
          </div>

          <div className="admin-users-stat">
            <h3>{approvedUsers}</h3>
            <p>Approved Accounts</p>
          </div>

          <div className="admin-users-stat">
            <h3>{rejectedUsers}</h3>
            <p>Rejected Accounts</p>
          </div>

        </div>

        {/* Search and filters */}
        <div className="admin-users-filters">

          <input
            type="text"
            placeholder="Search name, username, email or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="provider">Provider</option>
            <option value="consumer">Consumer</option>
            <option value="unassigned">Unassigned</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Account Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            value={approvalFilter}
            onChange={(e) => setApprovalFilter(e.target.value)}
          >
            <option value="all">All Approval Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

        </div>

        {/* Feedback messages */}
        {actionMessage && (
          <p className="admin-users-success">
            {actionMessage}
          </p>
        )}

        {error && (
          <p className="admin-users-error">
            {error}
          </p>
        )}

        {loading && <p>Loading users...</p>}

        {/* Users table */}
        {!loading && !error && (
          <div className="admin-users-table-container">

            <table className="admin-users-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Phone</th>
                  <th>Account Status</th>
                  <th>Approval Status</th>
                  <th>Business Verification</th>
                  <th>Date Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => {

                    const approvalStatus =
                      user.approval_status || "approved";

                    const isProcessing =
                      processingUserId === user.id;

                    const isVerifying =
                      processingVerificationId === user.id;

                    const isProvider =
                      user.role === "provider";

                    const isVerified =
                      user.business_is_verified === true;

                    return (
                      <tr key={user.id}>

                        <td>{user.id}</td>

                        <td>
                          {`${user.first_name || ""} ${user.last_name || ""}`.trim() ||
                            "Not provided"}
                        </td>

                        <td>{user.username}</td>

                        <td>{user.email || "Not provided"}</td>

                        <td>{formatStatus(user.role)}</td>

                        <td>{user.phone || "Not provided"}</td>

                        <td>
                          <span
                            className={
                              user.is_active
                                ? "user-status-active"
                                : "user-status-inactive"
                            }
                          >
                            {user.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td>
                          <span
                            className={getApprovalClass(approvalStatus)}
                          >
                            {formatStatus(approvalStatus)}
                          </span>
                        </td>

                        {/* Business verification */}
                        <td>
                          {isProvider ? (
                            user.business_profile_id ? (
                              <span
                                className={
                                  isVerified
                                    ? "approval-status-approved"
                                    : "approval-status-pending"
                                }
                              >
                                {isVerified
                                  ? "Verified"
                                  : "Not Verified"}
                              </span>
                            ) : (
                              <span>Business profile missing</span>
                            )
                          ) : (
                            <span>Not applicable</span>
                          )}
                        </td>

                        <td>
                          {user.date_joined
                            ? new Date(
                                user.date_joined
                              ).toLocaleDateString()
                            : "Not available"}
                        </td>

                        {/* Admin actions */}
                        <td>

                          {(approvalStatus === "pending" ||
                            approvalStatus === "rejected") && (
                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() =>
                                handleApproval(user.id, "approve")
                              }
                            >
                              {isProcessing
                                ? "Processing..."
                                : "Approve Account"}
                            </button>
                          )}

                          {approvalStatus === "pending" && (
                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() =>
                                handleApproval(user.id, "reject")
                              }
                            >
                              Reject Account
                            </button>
                          )}

                          {isProvider &&
                            user.business_profile_id &&
                            !isVerified && (
                              <button
                                type="button"
                                disabled={isVerifying}
                                onClick={() =>
                                  handleBusinessVerification(
                                    user,
                                    "approve"
                                  )
                                }
                              >
                                {isVerifying
                                  ? "Processing..."
                                  : "Verify Business"}
                              </button>
                            )}

                          {isProvider &&
                            user.business_profile_id &&
                            isVerified && (
                              <button
                                type="button"
                                disabled={isVerifying}
                                onClick={() =>
                                  handleBusinessVerification(
                                    user,
                                    "reject"
                                  )
                                }
                              >
                                {isVerifying
                                  ? "Processing..."
                                  : "Revoke Verification"}
                              </button>
                            )}

                          {approvalStatus === "approved" &&
                            !isProvider && (
                              <span>Reviewed</span>
                            )}

                        </td>

                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="11">
                      No users match your search or filters.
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

export default AdminUsers;
