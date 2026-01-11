// src/components/AdminSubscription.jsx
import React, { useState } from "react";
import axios from "axios";
import "./AdminSubscription.css";

const AdminSubscription = ({ user, subscriptions = [], setSubscriptions }) => {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("pending");
  const [searchQuery, setSearchQuery] = useState("");

  const handleApprove = async (userId, gcashReference) => {
    if (!window.confirm("Are you sure you want to approve this subscription?")) return;
    setLoading(true);
    try {
      const res = await axios.post("https://uniprep-po35.onrender.com/api/subscription/admin/approve", {
        userId,
        gcashReference,
      });
      alert(res.data.message);

      setSubscriptions(prev =>
        prev.map(sub =>
          sub.gcashReference === gcashReference ? { ...sub, status: "approved", approvedAt: new Date(), expiryDate: new Date(new Date().setMonth(new Date().getMonth() + 1)) } : sub
        )
      );
    } catch (err) {
      console.error("Approval failed:", err);
      alert("Failed to approve request.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeny = async (userId, gcashReference) => {
    if (!window.confirm("Are you sure you want to deny this subscription?")) return;
    setLoading(true);
    try {
      const res = await axios.post("https://uniprep-po35.onrender.com/api/subscription/admin/deny", {
        userId,
        gcashReference,
      });
      alert(res.data.message);

      setSubscriptions(prev =>
        prev.map(sub =>
          sub.gcashReference === gcashReference ? { ...sub, status: "denied" } : sub
        )
      );
    } catch (err) {
      console.error("Denial failed:", err);
      alert("Failed to deny request.");
    } finally {
      setLoading(false);
    }
  };

  const filteredRequests = subscriptions.filter(r => {
    const matchesStatus = r.status.toLowerCase() === activeTab;
    const matchesSearch =
      r.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.gcashReference.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status) => (
    <span className={`badge badge-${status.toLowerCase()}`}>{status.toUpperCase()}</span>
  );

  const formatDateTime = (dateString) => {
    if (!dateString) return "-";
    const dt = new Date(dateString);
    return `${dt.toLocaleDateString()} ${dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  const renderTable = (requestsToRender, showActions = false) => {
    if (requestsToRender.length === 0) {
      return (
        <div className="empty-state">
          <p>{searchQuery ? `No results found for "${searchQuery}"` : `No ${activeTab} subscription requests found.`}</p>
          {searchQuery && <button className="btn-link" onClick={() => setSearchQuery("")}>Clear Search</button>}
        </div>
      );
    }

    return (
      <div className="table-responsive">
        <table className="admin-requests-table">
          <thead>
            <tr>
              <th>User Details</th>
              <th>Plan Info</th>
              <th>GCash Reference</th>
              <th>Date Requested</th>
              <th>Approval Date</th>
              <th>Expiry Date</th>
              {showActions ? <th>Actions</th> : <th>Status</th>}
            </tr>
          </thead>
          <tbody>
            {requestsToRender.map(req => (
              <tr key={req.gcashReference}>
                <td>
                  <div className="user-info-stack">
                    <span className="user-name-primary">{req.displayName}</span>
                    <span className="user-email-secondary">{req.email}</span>
                  </div>
                </td>
                <td>
                  <div className="plan-info-stack">
                    <span className="plan-name-label">{req.plan}</span>
                    <span className="plan-price-label">₱{req.amount}</span>
                  </div>
                </td>
                <td><code className="ref-code">{req.gcashReference}</code></td>
                <td>{formatDateTime(req.date)}</td>
                <td>{formatDateTime(req.approvedAt)}</td>
                <td>{formatDateTime(req.expiryDate)}</td>
                <td>
                  {showActions ? (
                    <div className="action-buttons">
                      <button
                        className="btn btn-approve"
                        onClick={() => handleApprove(req.userId, req.gcashReference)}
                        disabled={loading}
                      >
                        Approve
                      </button>
                      <button
                        className="btn btn-deny"
                        onClick={() => handleDeny(req.userId, req.gcashReference)}
                        disabled={loading}
                      >
                        Deny
                      </button>
                    </div>
                  ) : (
                    getStatusBadge(req.status)
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <section className="admin-subscription-container">
      <header className="admin-header">
        <div className="header-text">
          <h2>Subscription Management</h2>
          <p>Review and manage user subscription upgrades.</p>
        </div>

        <div className="search-container">
          <input
            type="text"
            placeholder="Search name, email, or Ref #"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="admin-search-input"
          />
          {searchQuery && (
            <button className="search-clear" onClick={() => setSearchQuery("")}>&times;</button>
          )}
        </div>
      </header>

      <div className="admin-controls-row">
        <div className="admin-tabs">
          {["pending", "approved", "denied"].map((tab) => (
            <button
              key={tab}
              className={`tab-btn ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
              <span className="tab-count">
                ({subscriptions.filter(s => s.status.toLowerCase() === tab).length})
              </span>
            </button>
          ))}
        </div>
        <div className="admin-welcome-tag">
          Welcome, <strong>{user?.displayName || "Admin"}</strong>
        </div>
      </div>

      <div className={`admin-tab-content ${loading ? "content-loading" : ""}`}>
        {renderTable(filteredRequests, activeTab === "pending")}
      </div>
    </section>
  );
};

export default AdminSubscription;
