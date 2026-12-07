import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, errorMessage } from "../api";
import { useAuth } from "../auth";
import CampusGallery from "../components/CampusGallery";
import ComplaintTable from "../components/ComplaintTable";

export default function StudentDashboard() {
  const { user } = useAuth();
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
        setComplaints(listResponse.data.slice(0, 5));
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

  return (
    <>
      <section className="portal-hero">
        <img src="/campus/walkway.jpg" alt="Students on a college pathway" />
        <div className="portal-hero-shade" />
        <div className="page-header portal-hero-content">
          <div>
            <p className="eyebrow">Student portal</p>
            <h1>Good day, {user.first_name || user.full_name.split(" ")[0]}.</h1>
            <p className="muted">
              File a campus complaint and follow it from submission to resolution.
            </p>
          </div>
          <Link className="button button-primary" to="/complaints/new">
            New complaint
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
          <span>Total filed</span>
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
      <section className="panel">
        <div className="panel-head">
          <h2>Recent complaints</h2>
          <Link to="/complaints">View all</Link>
        </div>
        {!summary ? (
          <p className="muted panel-pad">Loading complaints…</p>
        ) : summary.total === 0 ? (
          <div className="empty">
            <p>You have not filed a complaint yet.</p>
            <Link className="button button-secondary" to="/complaints/new">
              Submit the first one
            </Link>
          </div>
        ) : (
          <ComplaintTable complaints={complaints} detailBase="/complaints" />
        )}
      </section>
    </>
  );
}
