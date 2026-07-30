import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <section className="hero">
      <div className="hero-card">
        <p className="eyebrow">MERN Stack Internship Assessment</p>
        <h1>
          Two-token auth,{" "}
          <span className="gradient-text">built the right way</span>
        </h1>
        <p className="lead">
          Short-lived access tokens in memory + long-lived refresh tokens in
          httpOnly cookies. Sign up, log in, and open a protected dashboard.
        </p>
        <div className="hero-actions">
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn btn-primary">
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link to="/signup" className="btn btn-primary">
                Create account
              </Link>
              <Link to="/login" className="btn btn-secondary">
                Log in
              </Link>
            </>
          )}
        </div>

        <ul className="feature-grid">
          <li>
            <strong>Access token</strong>
            <span>JWT · ~15 minutes · Authorization header</span>
          </li>
          <li>
            <strong>Refresh token</strong>
            <span>JWT · 7 days · httpOnly cookie · rotated</span>
          </li>
          <li>
            <strong>Protected routes</strong>
            <span>Dashboard requires a valid access token</span>
          </li>
        </ul>
      </div>
    </section>
  );
}
