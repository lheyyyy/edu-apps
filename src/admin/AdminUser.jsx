import React, { useState, useMemo } from "react";
import "./AdminUser.css";
import { FaTrash, FaUserShield, FaCircle, FaSearch, FaSortAmountDown, FaSortAmountUp } from "react-icons/fa";
import axios from "axios";

const AdminUser = ({ users, setUsers }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "createdAt", direction: "desc" });

  // Delete user logic
  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    setLoading(true);
    setError("");
    try {
      const res = await axios.delete(`https://uniprep-po35.onrender.com/api/users/${userId}`);
      if (res.data.success) {
        setUsers((prev) => prev.filter((u) => u._id !== userId));
      } else {
        setError(res.data.message || "Failed to delete user.");
      }
    } catch (err) {
      setError("Server error. Failed to delete user.");
    } finally {
      setLoading(false);
    }
  };

  // Role toggle logic
  const handleToggleAdmin = async (userId, isAdmin) => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.put(`https://uniprep-po35.onrender.com/api/users/${userId}/role`, {
        isAdmin: !isAdmin,
      });
      if (res.data.success) {
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, isAdmin: !isAdmin } : u))
        );
      }
    } catch (err) {
      setError("Server error. Failed to update role.");
    } finally {
      setLoading(false);
    }
  };

  // Sorting handler
  const requestSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  // Filter and Sort users using useMemo for performance
  const filteredAndSortedUsers = useMemo(() => {
    let items = users.filter((u) =>
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u._id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (sortConfig.key) {
      items.sort((a, b) => {
        const valA = a[sortConfig.key];
        const valB = b[sortConfig.key];

        if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
        if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }
    return items;
  }, [users, searchTerm, sortConfig]);

  const getSortIcon = (name) => {
    if (sortConfig.key !== name) return <FaSortAmountDown style={{ opacity: 0.2 }} />;
    return sortConfig.direction === "asc" ? <FaSortAmountUp /> : <FaSortAmountDown />;
  };

  return (
    <div className="admin-user-card">
      <div className="admin-header">
        <div className="header-title">
          <h2>User Management</h2>
          <p>{filteredAndSortedUsers.length} total users found</p>
        </div>
        
        <div className="header-actions">
          <div className="search-container">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search by email or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          {loading && <div className="loader-pill">Processing...</div>}
        </div>
      </div>

      {error && <div className="admin-error-banner">{error}</div>}

      <div className="table-responsive">
        <table className="admin-user-table">
          <thead>
            <tr>
              <th onClick={() => requestSort("email")} className="sortable-th">
                User Info {getSortIcon("email")}
              </th>
              <th onClick={() => requestSort("isAdmin")} className="sortable-th">
                Role {getSortIcon("isAdmin")}
              </th>
              <th onClick={() => requestSort("createdAt")} className="sortable-th">
                Joined Date {getSortIcon("createdAt")}
              </th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSortedUsers.length === 0 ? (
              <tr>
                <td colSpan="4" className="admin-user-empty">
                  No users match your criteria.
                </td>
              </tr>
            ) : (
              filteredAndSortedUsers.map((u) => (
                <tr key={u._id}>
                  <td>
                    <div className="user-info-cell">
                      <div className="user-avatar">
                        {u.email.charAt(0).toUpperCase()}
                      </div>
                      <div className="user-details">
                        <span className="user-email">{u.email}</span>
                        <span className="user-id">ID: {u._id.slice(-6)}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`role-badge ${u.isAdmin ? "admin" : "user"}`}>
                      <FaCircle className="dot" />
                      {u.isAdmin ? "Administrator" : "Standard User"}
                    </span>
                  </td>
                  <td>
                    <span className="date-text">
                      {new Date(u.createdAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </td>
                  <td className="admin-actions">
                    <button
                      className="action-btn shield"
                      onClick={() => handleToggleAdmin(u._id, u.isAdmin)}
                      title="Toggle Permissions"
                      disabled={loading}
                    >
                      <FaUserShield />
                    </button>
                    <button
                      className="action-btn trash"
                      onClick={() => handleDeleteUser(u._id)}
                      title="Delete User"
                      disabled={loading}
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUser;