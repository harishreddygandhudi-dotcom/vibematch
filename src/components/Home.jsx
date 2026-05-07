import React from 'react';
import "./Home.css";
import { FaPowerOff } from "react-icons/fa";

const Home = () => {
  return (
    <div className="home-container">
      {/* Header */}
      <header className="topbar">
        <div className="logo-section">
          <img
            src="/logo.png"
            alt="logo"
            className="logo"
          />
        </div>

        <button className="logout-btn"> 
          <FaPowerOff />
        </button>
      </header>

      {/* Main */}
      <div className="main-layout">
        {/* Sidebar */}
        <aside className="sidebar">
          <h3>Menu</h3>
        </aside>

        {/* Content */}
        <section className="content">
          <h3>Content</h3>
        </section>
      </div>

      {/* Footer */}
      <footer className="footer">
        Copyright @ 2026. All rights reserved.
      </footer>
    </div>
  );
};

export default Home;