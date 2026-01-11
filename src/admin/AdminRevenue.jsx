// src/Admin/AdminRevenue.jsx
import React, { useState, useEffect } from "react";
import "./AdminRevenue.css";
import { FaDollarSign, FaSpinner, FaDownload, FaCalendarAlt } from "react-icons/fa";
import axios from "axios";

// CHART.JS
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

// PDF
import jsPDF from "jspdf";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

const AdminRevenue = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [filteredSubs, setFilteredSubs] = useState([]);
  const [loading, setLoading] = useState(false);

  const [totals, setTotals] = useState({
    totalRevenue: 0,
    daily: 0,
    monthly: 0,
    yearly: 0,
  });

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // FETCH DATA
  const fetchSubscriptions = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        "https://uniprep-po35.onrender.com/api/subscription/admin/all"
      );

      if (res.data.success) {
        const approved = (res.data.history || []).filter(
          s => s.status === "approved" && s.approvedAt
        );

        setSubscriptions(approved);
        applyFilter(approved, fromDate, toDate);
      }
    } catch (err) {
      console.error("Failed to fetch subscriptions:", err);
    } finally {
      setLoading(false);
    }
  };

  // FILTER LOGIC
  const applyFilter = (subs, from, to) => {
    let data = [...subs];

    if (from) {
      data = data.filter(s => new Date(s.approvedAt) >= new Date(from));
    }

    if (to) {
      const end = new Date(to);
      end.setHours(23, 59, 59);
      data = data.filter(s => new Date(s.approvedAt) <= end);
    }

    setFilteredSubs(data);
    calculateRevenue(data);
  };

  // CALCULATION LOGIC
  const calculateRevenue = (subs) => {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    let daily = 0, monthly = 0, yearly = 0, totalRevenue = 0;

    subs.forEach(sub => {
      const date = new Date(sub.approvedAt);
      const amount = Number(sub.amount) || 0;

      totalRevenue += amount;
      if (date >= startOfDay) daily += amount;
      if (date >= startOfMonth) monthly += amount;
      if (date >= startOfYear) yearly += amount;
    });

    setTotals({ totalRevenue, daily, monthly, yearly });
  };

  // CSV EXPORT
  const exportCSV = (headers, rows, filename) => {
    const csv = [
      headers.join(","),
      ...rows.map(r => r.map(v => `"${v}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadCSV = () => {
    if (!filteredSubs.length) return;
    const headers = ["User", "Plan", "Amount", "Approved At"];
    const rows = filteredSubs.map(s => [
      s.displayName,
      s.plan,
      s.amount,
      new Date(s.approvedAt).toLocaleString(),
    ]);
    exportCSV(headers, rows, "revenue_all");
  };

  const downloadMonthlyCSV = () => {
    const monthly = {};
    filteredSubs.forEach(s => {
      const date = new Date(s.approvedAt);
      const key = `${date.getFullYear()}-${date.getMonth() + 1}`;
      monthly[key] = (monthly[key] || 0) + Number(s.amount);
    });
    const headers = ["Month", "Total Revenue"];
    const rows = Object.entries(monthly).map(([k, v]) => [k, v]);
    exportCSV(headers, rows, "revenue_monthly");
  };

  // PDF EXPORT
  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("NoteVerse Revenue Report", 14, 20);
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 28);

    let y = 40;
    doc.setFontSize(11);
    filteredSubs.forEach((s, i) => {
      const text = `${i + 1}. ${s.displayName} | ${s.plan} | ₱${s.amount} | ${new Date(s.approvedAt).toLocaleDateString()}`;
      doc.text(text, 14, y);
      y += 8;
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
    });

    doc.save(`Revenue_Report_${new Date().toISOString().split("T")[0]}.pdf`);
  };

  // CHART CONFIG
  const chartData = () => {
    const monthly = {};
    filteredSubs.forEach(s => {
      const d = new Date(s.approvedAt);
      const label = d.toLocaleString('default', { month: 'short', year: 'numeric' });
      monthly[label] = (monthly[label] || 0) + Number(s.amount);
    });

    return {
      labels: Object.keys(monthly),
      datasets: [
        {
          label: "Revenue (₱)",
          data: Object.values(monthly),
          backgroundColor: "#3182ce",
          borderRadius: 6,
          borderSkipped: false,
        },
      ],
    };
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  useEffect(() => {
    applyFilter(subscriptions, fromDate, toDate);
  }, [fromDate, toDate, subscriptions]);

  return (
    <div className="revenue-admin-container">
      <div className="revenue-header-section">
        <h2 className="revenue-page-title">Revenue Overview</h2>
        <div className="revenue-action-buttons">
          <button className="revenue-btn revenue-btn-csv" onClick={downloadCSV}>
            <FaDownload /> Export CSV
          </button>
          <button className="revenue-btn revenue-btn-monthly" onClick={downloadMonthlyCSV}>
            <FaDownload /> Monthly CSV
          </button>
          <button className="revenue-btn revenue-btn-pdf" onClick={downloadPDF}>
            <FaDownload /> Download PDF
          </button>
        </div>
      </div>

      {loading ? (
        <div className="revenue-loading-state">
          <FaSpinner className="revenue-spin-icon" /> 
          <span>Updating financial records...</span>
        </div>
      ) : (
        <>
          {/* CALENDAR FILTERS */}
          <div className="revenue-filter-container">
            <div className="revenue-date-picker">
              <FaCalendarAlt />
              <input 
                type="date" 
                value={fromDate} 
                onChange={e => setFromDate(e.target.value)} 
              />
            </div>
            <span className="revenue-date-range-to">to</span>
            <div className="revenue-date-picker">
              <FaCalendarAlt />
              <input 
                type="date" 
                value={toDate} 
                onChange={e => setToDate(e.target.value)} 
              />
            </div>
          </div>

          {/* SUMMARY CARDS */}
          <div className="revenue-stats-grid">
            <div className="revenue-stat-card revenue-card-total">
              <div className="revenue-card-icon-box"><FaDollarSign /></div>
              <div className="revenue-card-body">
                <label>Total Revenue</label>
                <span>₱{totals.totalRevenue.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
              </div>
            </div>
            <div className="revenue-stat-card revenue-card-daily">
              <div className="revenue-card-icon-box"><FaDollarSign /></div>
              <div className="revenue-card-body">
                <label>Today's Income</label>
                <span>₱{totals.daily.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
              </div>
            </div>
            <div className="revenue-stat-card revenue-card-monthly">
              <div className="revenue-card-icon-box"><FaDollarSign /></div>
              <div className="revenue-card-body">
                <label>This Month</label>
                <span>₱{totals.monthly.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
              </div>
            </div>
            <div className="revenue-stat-card revenue-card-yearly">
              <div className="revenue-card-icon-box"><FaDollarSign /></div>
              <div className="revenue-card-body">
                <label>This Year</label>
                <span>₱{totals.yearly.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
              </div>
            </div>
          </div>

          {/* CHART */}
          {filteredSubs.length > 0 && (
            <div className="revenue-chart-container">
              <Bar 
                data={chartData()} 
                options={{ 
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } }
                }} 
              />
            </div>
          )}

          {/* REVENUE TABLE */}
          <div className="revenue-table-wrapper">
            <table className="revenue-data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Plan</th>
                  <th>Amount</th>
                  <th>Approved At</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubs.map(s => (
                  <tr key={s.gcashReference || Math.random()}>
                    <td>{s.displayName}</td>
                    <td><span className="revenue-plan-tag">{s.plan}</span></td>
                    <td className="revenue-amount-text">₱{Number(s.amount).toFixed(2)}</td>
                    <td>{new Date(s.approvedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
                {filteredSubs.length === 0 && (
                  <tr>
                    <td colSpan="4" className="revenue-empty-table">
                      No approved transactions found for this period.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminRevenue;