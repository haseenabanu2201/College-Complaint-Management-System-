import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, errorMessage } from "../api";
import CampusGallery from "../components/CampusGallery";
import ComplaintTable from "../components/ComplaintTable";

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/complaints/summary/"), api.get("/complaints/")])
      .then(([summaryResponse, listResponse]) => {
        if (!active) {
          return;
        }
        setSummary(summaryResponse.data);
        setComplaints(listResponse.data.slice(0, 6));
      })
      .catch((err) => {
        if (active) {
          setError(errorMessage(err));
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const maxCount = summary
    ? Math.max(...summary.by_category.map((item) => item.count), 1)
    : 1;

  return (
    <>
      <section className="portal-hero">
        <img src="/campus/campus-hall.jpg" alt="College main hall" />
        <div className="portal-hero-shade" />
        <div className="page-header portal-hero-content">
          <div>
            <p className="eyebrow">Admin portal</p>
            <h1>Complaint register</h1>
            <p className="muted">
              Review open cases, place each one in the right category, and record when it is resolved.
            </p>
          </div>
          <Link className="button button-primary" to="/admin/complaints">
            Open full register
          </Link>
        </div>
      </section>
      <CampusGallery limit={4} />
      {error ? (
        <p className="banner banner-error" role="alert">
          {error}
        </p>
      ) : null}
      <section className="stat-grid">
        <article className="stat-card">
          <span>All complaints</span>
          <strong>{summary ? summary.total : "—"}</strong>
        </article>
        <article className="stat-card stat-pending">
          <span>Pending</span>
          <strong>{summary ? summary.pending : "—"}</strong>
        </article>
        <article className="stat-card stat-progress">
          <span>In progress</span>
          <strong>{summary ? summary.in_progress : "—"}</strong>
        </article>
        <article className="stat-card stat-resolved">
          <span>Resolved</span>
          <strong>{summary ? summary.resolved : "—"}</strong>
        </article>
      </section>
      <div className="split">
        <section className="panel">
          <div className="panel-head">
            <h2>Latest filings</h2>
            <Link to="/admin/complaints">View all</Link>
          </div>
          {!summary ? (
            <p className="muted panel-pad">Loading complaints…</p>
          ) : (
            <ComplaintTable complaints={complaints} detailBase="/admin/complaints" showStudent />
          )}
        </section>
        <section className="panel">
          <div className="panel-head">
            <h2>By category</h2>
          </div>
          <ul className="bars">
            {(summary?.by_category || []).map((item) => (
              <li key={item.category}>
                <div>
                  <span>{item.label}</span>
                  <strong>{item.count}</strong>
                </div>
                <div className="bar-track">
                  <span style={{ width: `${(item.count / maxCount) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
