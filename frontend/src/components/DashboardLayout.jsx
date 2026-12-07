
import React from "react";
import "../styles/Dashboard.css";
import { Link, useNavigate } from "react-router-dom";
import { logoutUser } from "../services/authService";

function DashboardLayout({ title, links, children }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  return (
    <div className="dashboard-layout">

      <aside className="dashboard-sidebar">

        <h2>KenyaConnect</h2>

        <p className="dashboard-label">
          {title}
        </p>

        <nav>
          {links.map((link) => (
            <Link key={link.path} to={link.path}>
              {link.label}
            </Link>
          ))}
        </nav>

        <button onClick={handleLogout}>
          Logout
        </button>

      </aside>

      <main className="dashboard-main">

        <header className="dashboard-header">
          <h1>{title}</h1>
          <span>KenyaConnect Portal</span>
        </header>

        <section className="dashboard-content">
          {children}
        </section>

      </main>

    </div>
  );
}

export default DashboardLayout;
