import React from "react";
import "./AdminDashboard.css";
import { 
  FaUsers, 
  FaClipboardList, 
  FaCheckCircle, 
  FaMoneyBillWave,
  FaChartLine 
} from "react-icons/fa";

const AdminDashboard = ({ user, subscriptions = [], userStats = {} }) => {
  // Destructure with default values to prevent "undefined" errors
  const { totalUsers = 0, daily = 0, monthly = 0, yearly = 0 } = userStats;

  // Calculate total revenue from approved subscriptions
  const totalRevenue = subscriptions
    .filter(sub => sub.status?.toLowerCase() === "approved")
    .reduce((sum, sub) => sum + (Number(sub.amount) || 0), 0);

  // Count pending subscriptions
  const pendingCount = subscriptions.filter(
    sub => sub.status?.toLowerCase() === "pending"
  ).length;

  return (
    <div className="admin-dashboard">
      <header className="dashboard-welcome">
        <h2>Dashboard Overview</h2>
        <p>
          Welcome back, <strong>{user?.displayName || "Admin"}</strong>. Here's what's happening today.
        </p>
      </header>

      <div className="dashboard-widgets">
        
        {/* Widget 1: Total Revenue */}
        <div className="widget">
          <div className="widget-header">
            <div className="widget-icon icon-revenue">
              <FaMoneyBillWave />
            </div>
            <div className="widget-info">
              <h3>Total Revenue</h3>
              <p className="main-stat">₱{totalRevenue.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Widget 2: Total User Base */}
        <div className="widget">
          <div className="widget-header">
            <div className="widget-icon icon-users">
              <FaUsers />
            </div>
            <div className="widget-info">
              <h3>Total Users</h3>
              <p className="main-stat">{totalUsers.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Widget 3: Growth Activity (Detailed Grid) */}
        <div className="widget">
          <div className="widget-header">
            <div className="widget-icon icon-users">
              <FaChartLine />
            </div>
            <div className="widget-info">
              <h3>Growth Stats</h3>
            </div>
          </div>
          <div className="user-stats-grid">
            <div className="stat-item">
              <span className="stat-label">Daily</span>
              <span className="stat-value">+{daily}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Monthly</span>
              <span className="stat-value">+{monthly}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Yearly</span>
              <span className="stat-value">+{yearly}</span>
            </div>
          </div>
        </div>

        {/* Widget 4: Pending Subscriptions */}
        <div className="widget">
          <div className="widget-header">
            <div className="widget-icon icon-subs">
              <FaClipboardList />
            </div>
            <div className="widget-info">
              <h3>Pending Requests</h3>
              <p className="main-stat">{pendingCount}</p>
            </div>
          </div>
        </div>

        {/* Widget 5: System Status */}
        <div className="widget">
          <div className="widget-header">
            <div className="widget-icon icon-status">
              <FaCheckCircle />
            </div>
            <div className="widget-info">
              <h3>System Status</h3>
              <p className="main-stat" style={{ color: "#16a34a" }}>Healthy</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;