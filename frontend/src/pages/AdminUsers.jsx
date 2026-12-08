
import React, { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const links = [
    { label: "Overview", path: "/admin-dashboard" },
    { label: "Manage Users", path: "/admin-dashboard/users" },
    { label: "Service Providers", path: "/admin-dashboard/providers" },
    { label: "Subscriptions", path: "/admin-dashboard/subscriptions" },
    { label: "Settings", path: "/admin-dashboard/settings" },
  ];

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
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
    };

    fetchUsers();
  }, []);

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

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  return (
    <DashboardLayout title="Manage Users" links={links}>
      <div className="admin-users-page">

        <div className="admin-users-heading">
          <h2>User Management</h2>
          <p>View and manage registered KenyaConnect users.</p>
        </div>

        <div className="admin-users-summary">
          <div className="admin-users-stat">
            <h3>{users.length}</h3>
            <p>Total Registered Users</p>
          </div>

          <div className="admin-users-stat">
            <h3>{users.filter((user) => user.is_active).length}</h3>
            <p>Active Users</p>
          </div>

          <div className="admin-users-stat">
            <h3>{users.filter((user) => !user.is_active).length}</h3>
            <p>Inactive Users</p>
          </div>
        </div>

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
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {loading && <p>Loading users...</p>}

        {error && <p className="admin-users-error">{error}</p>}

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
                  <th>Status</th>
                  <th>Date Joined</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr key={user.id}>
                      <td>{user.id}</td>

                      <td>
                        {`${user.first_name || ""} ${user.last_name || ""}`.trim() || "Not provided"}
                      </td>

                      <td>{user.username}</td>
                      <td>{user.email || "Not provided"}</td>

                      <td>
                        {user.role
                          ? user.role.charAt(0).toUpperCase() +
                            user.role.slice(1)
                          : "Unassigned"}
                      </td>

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
                        {user.date_joined
                          ? new Date(user.date_joined).toLocaleDateString()
                          : "Not available"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8">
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
