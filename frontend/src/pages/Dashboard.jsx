import { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const res = await api.get("/api/auth/dashboard");
        if (active) setData(res.data);
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Failed to load dashboard.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="dashboard">
      <div className="dashboard-header">
        <div>
          <p className="eyebrow">Protected route</p>
          <h1>Hello, {user?.name}</h1>
          <p className="muted">{user?.email}</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={logout}>
          Log out
        </button>
      </div>

      {loading && (
        <div className="panel">
          <div className="spinner" />
          <p>Loading protected data…</p>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {data && (
        <>
          <div className="panel success-panel">
            <h2>{data.message}</h2>
            <p className="muted">
              This content was returned only after the API verified your access
              token. If the token expired, the client silently refreshed it via
              the httpOnly refresh cookie.
            </p>
          </div>

          <div className="stats-grid">
            <article className="stat-card">
              <span>Projects</span>
              <strong>{data.stats.projects}</strong>
            </article>
            <article className="stat-card">
              <span>Tasks done</span>
              <strong>{data.stats.tasksCompleted}</strong>
            </article>
            <article className="stat-card">
              <span>Notifications</span>
              <strong>{data.stats.notifications}</strong>
            </article>
          </div>

          <div className="panel">
            <h3>Token model (this app)</h3>
            <ul className="token-list">
              <li>
                <strong>Access JWT</strong> — short-lived, stored in memory
                (Axios), sent as <code>Bearer</code> header
              </li>
              <li>
                <strong>Refresh JWT</strong> — long-lived, httpOnly cookie,
                rotated on each refresh, hashed in MongoDB
              </li>
            </ul>
          </div>
        </>
      )}
    </section>
  );
}
