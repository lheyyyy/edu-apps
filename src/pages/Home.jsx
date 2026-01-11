import React, { useState, useEffect } from "react";
import "../styles/Home.css";
import Subscription from "./Subscription";
import { FaCrown } from "react-icons/fa";
import {
  FaStar, FaBrain, FaUsers, FaCog,
  FaBars, FaTimes, FaMoon, FaSun,
  FaQuestionCircle, FaGoogle, FaShieldAlt
} from "react-icons/fa";

// Assets
import logo from "../assets/logo.png";
import noteverseImg from "../assets/noteverse.png";
import reviewhubImg from "../assets/reviewhub.png";
import collabeduImg from "../assets/collabedu.png";

// Firebase & backend
import { auth, loginWithGoogle, logout } from "../firebase";
import axios from "axios";

// Games
import NoteVerse from "../games/noteverse/noteverse";
import ReviewHub from "../games/reviewhub/reviewhub";
import CollabEDU from "../games/collabedu/collabedu";
import Admin from "../admin/admin";

/* ================= TOOL CARD ================= */
const ToolCard = ({
  title,
  subtitle,
  buttonText,
  buttonClass,
  onAction,
  image,
  themeColor
}) => (
  <div className="tool-card">
    <div
      className="card-illustration-stage"
      style={{ "--glow-color": themeColor }}
    >
      <img src={image} alt={title} className="card-floating-img" />
    </div>

    <div className="card-content-area">
      <h3 className="card-title">{title}</h3>
      <p className="card-subtitle">{subtitle}</p>
    </div>

    <button className={`card-button ${buttonClass}`} onClick={onAction}>
      {buttonText}
    </button>
  </div>
);

/* ================= HOME ================= */
const Home = () => {
  const [user, setUser] = useState(null);
  const [currentGame, setCurrentGame] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [showSubscription, setShowSubscription] = useState(false);

  /* ---------- AUTH ---------- */
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        return;
      }

      try {
        const res = await axios.post("https://uniprep-po35.onrender.com/api/users/login", {
          uid: firebaseUser.uid,
          displayName: firebaseUser.displayName,
          email: firebaseUser.email,
          photoURL: firebaseUser.photoURL,
        });

        setUser(res.data.user);
      } catch (err) {
        console.error("Login error:", err);
        setUser({
          uid: firebaseUser.uid,
          displayName: firebaseUser.displayName,
          email: firebaseUser.email,
          photoURL: firebaseUser.photoURL,
          isAdmin: false,
          subscriptionActive: false,
        });
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    document.body.style.overflow = showMenu ? "hidden" : "auto";
  }, [showMenu]);

  /* ---------- HELPERS ---------- */
  const launchTool = (tool) => {
    if (!user) return alert("Please sign in first");

    // Admins automatically have subscription
    if (!user.subscriptionActive && !user.isAdmin) {
      setShowSubscription(true);
      return;
    }

    setCurrentGame(tool);
    setShowMenu(false);

    setTimeout(() => {
      const container = document.querySelector(".home-container");
      if (container) container.scrollTop = 0;
    }, 0);
  };

  const toggleTheme = () => setDarkMode(!darkMode);
  const isSubscribed = !!user?.subscriptionActive || user?.isAdmin;

  /* ================= RENDER ================= */
  return (
    <div className={`home-container ${darkMode ? "dark-mode" : ""}`}>
      {/* ===== GAMES ===== */}
      {currentGame === "NoteVerse" && <NoteVerse user={user} onBack={() => setCurrentGame(null)} />}
      {currentGame === "ReviewHub" && <ReviewHub user={user} onBack={() => setCurrentGame(null)} />}
      {currentGame === "CollabEDU" && <CollabEDU user={user} onBack={() => setCurrentGame(null)} />}
      {currentGame === "Admin" && <Admin user={user} onBack={() => setCurrentGame(null)} />}

      {!currentGame && (
        <>
          {/* ===== NAVBAR ===== */}
          <header className="navbar">
            <div className="navbar-inner">
              <div className="logo">
                <img src={logo} alt="Uni-Prep Logo" className="logo-img" />
                <span className="logo-text">Uni-Prep</span>
              </div>

              <div className="nav-icons">
                {!user ? (
                  <button className="google-login-btn" onClick={loginWithGoogle}>
                    <FaGoogle /> Sign in
                  </button>
                ) : (
                  <div className="user-profile-nav">
                    <div className="nav-avatar-circle">
                      {user.photoURL ? (
                        <img src={user.photoURL} alt="User" />
                      ) : (
                        user.displayName?.charAt(0)
                      )}
                    </div>
                    <span className="user-name">{user.displayName}</span>
                    <button className="logout-btn-nav" onClick={logout}>
                      Logout
                    </button>
                  </div>
                )}
                <span
                  className="icon burger-icon"
                  onClick={() => setShowMenu(true)}
                >
                  <FaBars />
                </span>
              </div>
            </div>
          </header>

          {/* ===== SIDEBAR OVERLAY ===== */}
          <div
            className={`home-sidebar-overlay ${showMenu ? "active" : ""}`}
            onClick={() => setShowMenu(false)}
          />

          {/* ===== SIDEBAR ===== */}
          <div className={`home-sidebar ${showMenu ? "open" : ""}`}>
            <div className="home-sidebar-header">
              <div className="logo">
                <img src={logo} alt="Logo" className="logo-img-small" />
                <span className="logo-text">Uni-Prep</span>
              </div>
              <button
                className="home-close-sidebar"
                onClick={() => setShowMenu(false)}
              >
                <FaTimes />
              </button>
            </div>

            <nav className="home-sidebar-nav">
              <div className="home-sidebar-user-info">
                <div className="home-sidebar-avatar-large">
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt="User" />
                  ) : (
                    user?.displayName?.charAt(0)
                  )}
                </div>
                <div className="home-sidebar-user-details">
                  <p className="home-sidebar-user-name">
                    {user?.displayName || "Guest User"}
                  </p>
                  <p className="home-sidebar-user-email">
                    {user?.email || "user@email.com"}
                  </p>
                </div>
              </div>

              <ul>
                <li onClick={() => launchTool("NoteVerse")}><FaStar />  NoteVerse</li>
                <li onClick={() => launchTool("ReviewHub")}><FaBrain /> ReviewHub</li>
                <li onClick={() => launchTool("CollabEDU")}><FaUsers /> CollabEDU</li>

                <hr />

                <li
                  className="home-sidebar-subscription"
                  onClick={() => {
                    setShowSubscription(true);
                    setShowMenu(false);
                  }}
                >
                  <FaCrown /> Subscription
                  {isSubscribed && (
                    <span className="subscription-status active">Active</span>
                  )}
                </li>

                <li onClick={toggleTheme}>
                  {darkMode ? <><FaSun /> Light Mode</> : <><FaMoon /> Dark Mode</>}
                </li>

                <li><FaQuestionCircle /> Help</li>

                {user?.isAdmin && (
                  <li onClick={() => launchTool("Admin")}><FaShieldAlt /> Admin</li>
                )}

                {user && (
                  <li className="home-sidebar-logout" onClick={logout}>
                    Logout
                  </li>
                )}
              </ul>
            </nav>
          </div>

          {/* ===== SUBSCRIPTION MODAL ===== */}
          {showSubscription && (
            <Subscription
              user={user}
              onClose={() => setShowSubscription(false)}
              onSubscriptionUpdate={(updatedUser) => setUser(updatedUser)}
            />
          )}

          {/* ===== MAIN ===== */}
          <main className="main-content">
            <div className="welcome-section">
              <h1>Hi {user?.displayName?.split(" ")[0] || "Student"}!</h1>
              <p>Select a tool to begin.</p>
            </div>

            <div className="tools-grid">
              <ToolCard
                title="NoteVerse"
                subtitle="Gamified Study Notes"
                buttonText="Launch"
                buttonClass="btn-noteverse"
                onAction={() => launchTool("NoteVerse")}
                image={noteverseImg}
                themeColor="rgba(46, 204, 113, 0.25)"
              />

              <ToolCard
                title="ReviewHub"
                subtitle="Exam Preparation"
                buttonText="Start"
                buttonClass="btn-reviewhub"
                onAction={() => launchTool("ReviewHub")}
                image={reviewhubImg}
                themeColor="rgba(243, 156, 18, 0.25)"
              />

              <ToolCard
                title="CollabEDU"
                subtitle="Group Projects"
                buttonText="Open"
                buttonClass="btn-collabedu"
                onAction={() => launchTool("CollabEDU")}
                image={collabeduImg}
                themeColor="rgba(52, 152, 219, 0.25)"
              />
            </div>
          </main>
        </>
      )}
    </div>
  );
};

export default Home;
