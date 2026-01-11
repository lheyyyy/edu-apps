import React, { useState, useEffect } from "react";
import "./admin.css";
import { 
  FaHome, 
  FaTachometerAlt, 
  FaUsers, 
  FaCog, 
  FaFileInvoiceDollar, 
  FaBars, 
  FaTimes, 
  FaMoneyBillWave 
} from "react-icons/fa";
import axios from "axios";

import AdminSubscription from "./AdminSubscription";
import AdminDashboard from "./AdminDashboard";
import AdminUser from "./AdminUser"; 
import AdminNoteVerse from "./AdminNoteVerse"; 
import AdminRevenue from "./AdminRevenue"; // ✅ New import

const Admin = ({ user, onBack }) => {
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Lifted state
  const [subscriptions, setSubscriptions] = useState([]);
  const [users, setUsers] = useState([]);
  const [userStats, setUserStats] = useState({
    totalUsers: 0,
    daily: 0,
    monthly: 0,
    yearly: 0
  });
  const [loading, setLoading] = useState(false);

  // Fetch subscriptions and users
  const fetchData = async () => {
    if (loading) return;
    setLoading(true);

    try {
      const subsRes = await axios.get("https://uniprep-po35.onrender.com/api/subscription/admin/all");
      if (subsRes.data.success) {
        setSubscriptions(subsRes.data.history || []);
      }

      const usersRes = await axios.get("https://uniprep-po35.onrender.com/api/users");
      if (usersRes.data.success) {
        const usersList = usersRes.data.users || [];
        setUsers(usersList);

        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfYear = new Date(now.getFullYear(), 0, 1);

        const daily = usersList.filter(u => new Date(u.createdAt) >= startOfDay).length;
        const monthly = usersList.filter(u => new Date(u.createdAt) >= startOfMonth).length;
        const yearly = usersList.filter(u => new Date(u.createdAt) >= startOfYear).length;

        setUserStats({
          totalUsers: usersList.length,
          daily,
          monthly,
          yearly
        });
      }
    } catch (err) {
      console.error("Failed to fetch admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const toggleSidebar = () => setSidebarOpen(prev => !prev);

  const getTitle = () => {
    if (activeMenu === "subscriptions") return "Subscription Requests";
    if (activeMenu === "users") return "User Management";
    if (activeMenu === "noteverse") return "NoteVerse";
    if (activeMenu === "revenue") return "Revenue";
    return activeMenu.charAt(0).toUpperCase() + activeMenu.slice(1);
  };

  return (
    <div className="admin-container">
      {!sidebarOpen && (
        <button
          className="floating-burger"
          onClick={toggleSidebar}
          title="Open Menu"
        >
          <FaBars />
        </button>
      )}

      <aside className={`admin-sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <div className="admin-sidebar-header">
          <div className="admin-sidebar-logo">Admin Panel</div>
          <button
            className="admin-sidebar-burger"
            onClick={toggleSidebar}
            title="Close Menu"
          >
            <FaTimes />
          </button>
        </div>

        <nav className="admin-sidebar-menu">
          <div className="menu-items">
            <button
              className={activeMenu === "dashboard" ? "admin-active-menu" : ""}
              onClick={() => setActiveMenu("dashboard")}
            >
              <FaTachometerAlt /> <span>Dashboard</span>
            </button>

            <button
              className={activeMenu === "subscriptions" ? "admin-active-menu" : ""}
              onClick={() => setActiveMenu("subscriptions")}
            >
              <FaFileInvoiceDollar /> <span>Subscriptions</span>
            </button>

            <button
              className={activeMenu === "users" ? "admin-active-menu" : ""}
              onClick={() => setActiveMenu("users")}
            >
              <FaUsers /> <span>Users</span>
            </button>

            <button
              className={activeMenu === "noteverse" ? "admin-active-menu" : ""}
              onClick={() => setActiveMenu("noteverse")}
            >
              <FaCog /> <span>NoteVerse</span>
            </button>

            <button
              className={activeMenu === "revenue" ? "admin-active-menu" : ""}
              onClick={() => setActiveMenu("revenue")}
            >
              <FaMoneyBillWave /> <span>Revenue</span>
            </button>
          </div>

          <div className="sidebar-footer">
            <button className="admin-home-btn" onClick={onBack}>
              <FaHome /> <span>Back to Home</span>
            </button>
          </div>
        </nav>
      </aside>

      <main className="admin-main">
        <div className="admin-content-body">
          {loading && subscriptions.length === 0 ? (
            <p>Loading admin data...</p>
          ) : (
            <>
              {activeMenu === "dashboard" && (
                <AdminDashboard
                  user={user}
                  subscriptions={subscriptions}
                  userStats={userStats}
                />
              )}

              {activeMenu === "subscriptions" && (
                <AdminSubscription
                  user={user}
                  subscriptions={subscriptions}
                  setSubscriptions={setSubscriptions}
                />
              )}

              {activeMenu === "users" && (
                <AdminUser
                  users={users}
                  setUsers={setUsers}
                />
              )}

              {activeMenu === "noteverse" && <AdminNoteVerse />}

              {activeMenu === "revenue" && <AdminRevenue />}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default Admin;
