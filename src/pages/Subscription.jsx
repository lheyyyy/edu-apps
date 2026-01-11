import React, { useEffect, useState } from "react";
import "../styles/subscription.css";
import { FaCrown, FaCheckCircle } from "react-icons/fa";
import axios from "axios";

// Assets
import monthlyQR from "../assets/monthly.png";
import yearlyQR from "../assets/yearly.png";

const PLANS = {
  monthly: { name: "Monthly", price: 50, image: monthlyQR },
  yearly: { name: "Yearly", price: 480, image: yearlyQR },
};

const Subscription = ({ user, onClose }) => {
  const [selectedPlan, setSelectedPlan] = useState("monthly");
  const [gcashReference, setGcashReference] = useState("");
  const [loading, setLoading] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState(null); 
  // null | "pending" | "approved" | "denied"
  const [checkingStatus, setCheckingStatus] = useState(true);

  // 🔹 Check subscription status like Admin.jsx
  useEffect(() => {
    const fetchUserSubscription = async () => {
      if (!user?._id) return;

      // Admins automatically have unlimited access
      if (user.isAdmin) {
        setSubscriptionStatus("approved");
        setCheckingStatus(false);
        return;
      }

      try {
        // Fetch all subscriptions (like Admin)
        const res = await axios.get(
          `https://uniprep-po35.onrender.com/api/subscription/admin/all`
        );

        if (res.data.success) {
          // Filter only this user's subscriptions
          const userSubs = res.data.history.filter(
            (sub) => sub.userId === user._id
          );

          if (userSubs.length === 0) {
            setSubscriptionStatus(null);
          } else {
            // Take the latest subscription
            const latestSub = userSubs[userSubs.length - 1];
            setSubscriptionStatus(latestSub.status);
          }
        }
      } catch (err) {
        console.error("Failed to fetch user subscription:", err);
      } finally {
        setCheckingStatus(false);
      }
    };

    fetchUserSubscription();
  }, [user]);

  // 💳 Submit payment
  const handleSubmitPayment = async () => {
    if (!user) return alert("Please log in first.");

    if (subscriptionStatus === "pending") {
      return alert("Your payment is still pending admin approval.");
    }

    if (!gcashReference.trim()) {
      return alert("Please enter your GCash transaction reference.");
    }

    setLoading(true);
    try {
      const res = await axios.post(
        "https://uniprep-po35.onrender.com/api/subscription/add",
        {
          userId: user._id,
          plan: selectedPlan,
          amount: PLANS[selectedPlan].price,
          gcashReference: gcashReference.trim(),
        }
      );

      if (res.data.success) {
        setSubscriptionStatus("pending");
      } else {
        alert(res.data.message || "Failed to submit payment.");
      }
    } catch (err) {
      console.error(err);
      alert("Payment submission failed.");
    } finally {
      setLoading(false);
    }
  };

  // ⏳ Loading
  if (checkingStatus) {
    return (
      <div className="subscription-overlay">
        <div className="subscription-modal">
          <p>Checking subscription status...</p>
        </div>
      </div>
    );
  }

  // ✅ Approved
  if (subscriptionStatus === "approved") {
    return (
      <div className="subscription-overlay">
        <div className="subscription-modal payment-success">
          <FaCheckCircle size={56} color="#27ae60" />
          <h3 style={{ marginTop: 12 }}>
            {user.isAdmin
              ? "Admin — Unlimited Access 🎉"
              : "You already have Premium 🎉"}
          </h3>
          <button className="subscription-close-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    );
  }

  // 🕒 Pending
  if (subscriptionStatus === "pending") {
    return (
      <div className="subscription-overlay">
        <div className="subscription-modal payment-success">
          <FaCheckCircle size={44} color="#f1c40f" />
          <h3 style={{ marginTop: 12 }}>Payment Pending ⏳</h3>
          <p style={{ fontSize: 13, color: "#555" }}>
            Your payment has been submitted and is awaiting admin approval.
            You cannot submit another payment yet.
          </p>
          <button className="subscription-close-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    );
  }

  // Denied or no subscription → allow payment
  return (
    <div className="subscription-overlay">
      <div className="subscription-modal">
        <div className="subscription-header">
          <FaCrown className="subscription-icon" />
          <h2>Uni-Prep Premium</h2>
        </div>

        <div className="modal-body-wrapper">
          <div className="modal-left-content">
            <p className="subscription-desc">
              Select a plan and pay via GCash. After payment, enter your transaction reference.
            </p>

            <div className="subscription-cards">
              {Object.keys(PLANS).map((key) => (
                <div
                  key={key}
                  className={`subscription-card ${
                    selectedPlan === key ? "active" : ""
                  }`}
                  onClick={() => setSelectedPlan(key)}
                >
                  <h3>{PLANS[key].name}</h3>
                  <p className="price">₱{PLANS[key].price}</p>
                  {key === "yearly" && <span className="discount-badge">Save 20%</span>}
                </div>
              ))}
            </div>

            <button
              className="subscription-upgrade-btn"
              onClick={handleSubmitPayment}
              disabled={loading}
            >
              {loading ? "Submitting..." : "I Have Paid"}
            </button>

            <button className="subscription-close-btn" onClick={onClose}>
              Close
            </button>
          </div>

          <div className="modal-right-qr">
            <p className="payment-instructions">
              Scan to Pay ₱{PLANS[selectedPlan].price}
            </p>
            <img
              src={PLANS[selectedPlan].image}
              alt="GCash QR"
              className="gcash-qr-img"
            />
            <input
              type="text"
              placeholder="GCash Reference"
              value={gcashReference}
              onChange={(e) => setGcashReference(e.target.value)}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Subscription;
