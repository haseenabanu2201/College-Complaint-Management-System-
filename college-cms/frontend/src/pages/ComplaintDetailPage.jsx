import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, errorMessage } from "../api";
import { useAuth } from "../auth";
import ConfirmDialog from "../components/ConfirmDialog";
import Field from "../components/Field";
import MenuSelect from "../components/MenuSelect";
import StatusPill from "../components/StatusPill";
import StatusTracker from "../components/StatusTracker";
import { CATEGORY_IMAGES } from "../campus";
import { CATEGORIES, STATUSES, formatDateTime } from "../constants";

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user.role === "admin";
  const listPath = isAdmin ? "/admin/complaints" : "/complaints";
  const [complaint, setComplaint] = useState(null);
  const [form, setForm] = useState({ category: "", status: "", admin_notes: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [missing, setMissing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get(`/complaints/${id}/`)
      .then((response) => {
        if (!active) {
          return;
        }
        setComplaint(response.data);
        setForm({
          category: response.data.category,
          status: response.data.status,
          admin_notes: response.data.admin_notes || "",
        });
      })
      .catch((err) => {
        if (!active) {
          return;
        }
        if (err.response?.status === 404) {
          setMissing(true);
        } else {
          setError(errorMessage(err));
        }
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function save(nextStatus = form.status) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const { data } = await api.patch(`/complaints/${id}/`, {
        category: form.category,
        status: nextStatus,
        admin_notes: form.admin_notes,
      });
      setComplaint(data);
      setForm({
        category: data.category,
        status: data.status,
        admin_notes: data.admin_notes || "",
      });
      setMessage(nextStatus === "resolved" ? "Complaint marked as resolved." : "Complaint updated.");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function removeComplaint() {
    setBusy(true);
    setError("");
    try {
      await api.delete(`/complaints/${id}/`);
      navigate(listPath);
    } catch (err) {
      setError(errorMessage(err));
      setConfirmingDelete(false);
    } finally {
      setBusy(false);
    }
  }

  if (missing) {
    return (
      <div className="empty">
        <p>This complaint is not on your record.</p>
        <Link to={listPath}>Back to complaints</Link>
      </div>
    );
  }

  if (!complaint) {
    return <p className="muted">{error || "Loading complaint…"}</p>;
  }

  return (
    <>
      <section className="portal-hero portal-hero-slim">
        <img
          src={CATEGORY_IMAGES[complaint.category] || "/campus/campus-hall.jpg"}
          alt={complaint.category_label}
        />
        <div className="portal-hero-shade" />
        <div className="page-header portal-hero-content">
          <div>
            <p className="eyebrow">
              <Link to={listPath}>Complaints</Link>
              <span> / {complaint.reference}</span>
            </p>
            <h1>{complaint.title}</h1>
            <p className="meta-row">
              <span className="mono">{complaint.reference}</span>
              <StatusPill status={complaint.status} label={complaint.status_label} />
              <span>{complaint.category_label}</span>
            </p>
          </div>
          {isAdmin ? null : (
            <div className="hero-actions">
              <Link className="button button-primary" to={`/complaints/${complaint.id}/edit`}>
                Edit
              </Link>
              <button className="button button-danger" type="button" onClick={() => setConfirmingDelete(true)}>
                Delete
              </button>
            </div>
          )}
        </div>
      </section>
      <div className={isAdmin ? "split detail-split" : "detail-single"}>
        <section className="panel detail-copy">
          <StatusTracker complaint={complaint} />
          <h2>Description</h2>
          <p className="prose">{complaint.description}</p>
          <dl className="meta-list">
            <div>
              <dt>Submitted</dt>
              <dd>{formatDateTime(complaint.submitted_at)}</dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd>{formatDateTime(complaint.updated_at)}</dd>
            </div>
            <div>
              <dt>Resolved</dt>
              <dd>{complaint.resolved_at ? formatDateTime(complaint.resolved_at) : "Not yet"}</dd>
            </div>
          </dl>
          {complaint.admin_notes ? (
            <blockquote>
              <span>Office note</span>
              {complaint.admin_notes}
            </blockquote>
          ) : null}
        </section>
        {isAdmin ? (
          <aside className="panel form-panel">
            <h2>Update case</h2>
            <p className="muted">Recategorise the complaint, move its status, or mark it resolved.</p>
            {message ? (
              <p className="banner banner-success" role="status">
                {message}
              </p>
            ) : null}
            {error ? (
              <p className="banner banner-error" role="alert">
                {error}
              </p>
            ) : null}
            <MenuSelect
              label="Category"
              value={form.category}
              onChange={(value) => setForm({ ...form, category: value })}
              options={CATEGORIES}
            />
            <MenuSelect
              label="Status"
              value={form.status}
              onChange={(value) => setForm({ ...form, status: value })}
              options={STATUSES}
            />
            <Field label="Office note" hint="Visible to the student who filed this complaint.">
              <textarea
                rows={5}
                value={form.admin_notes}
                onChange={(event) => setForm({ ...form, admin_notes: event.target.value })}
              />
            </Field>
            <div className="student-card">
              <span>Filed by</span>
              <strong>{complaint.student.full_name}</strong>
              <small>{complaint.student.student_id}</small>
              <small>{complaint.student.department}</small>
              <small>{complaint.student.email}</small>
            </div>
            <div className="form-actions">
              <button className="button button-secondary" type="button" disabled={busy} onClick={() => save()}>
                {busy ? "Saving…" : "Save changes"}
              </button>
              <button
                className="button button-primary"
                type="button"
                disabled={busy || complaint.status === "resolved"}
                onClick={() => save("resolved")}
              >
                Mark as resolved
              </button>
            </div>
          </aside>
        ) : null}
      </div>
      {confirmingDelete ? (
        <ConfirmDialog
          title="Delete this complaint?"
          body={`${complaint.reference} will be removed from your record.`}
          confirmLabel="Delete complaint"
          busy={busy}
          onCancel={() => setConfirmingDelete(false)}
          onConfirm={removeComplaint}
        />
      ) : null}
    </>
  );
}
