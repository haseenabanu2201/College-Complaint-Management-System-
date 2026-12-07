import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, errorMessage } from "../api";
import { useAuth } from "../auth";
import ComplaintTable from "../components/ComplaintTable";
import ConfirmDialog from "../components/ConfirmDialog";
import MenuSelect from "../components/MenuSelect";
import { CATEGORIES, STATUSES } from "../constants";

export default function ComplaintListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user.role === "admin";
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [complaints, setComplaints] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams();
    if (status) {
      params.set("status", status);
    }
    if (category) {
      params.set("category", category);
    }
    if (submittedSearch) {
      params.set("search", submittedSearch);
    }
    const query = params.toString();
    let active = true;
    setLoading(true);
    api
      .get(`/complaints/${query ? `?${query}` : ""}`)
      .then((response) => {
        if (active) {
          setComplaints(response.data);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(errorMessage(err));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [status, category, submittedSearch]);

  async function confirmDelete() {
    if (!pendingDelete) {
      return;
    }
    setDeleting(true);
    setError("");
    try {
      await api.delete(`/complaints/${pendingDelete.id}/`);
      setComplaints((current) => current.filter((item) => item.id !== pendingDelete.id));
      setPendingDelete(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <section className="portal-hero portal-hero-slim">
        <img
          src={isAdmin ? "/campus/archway.jpg" : "/campus/students.jpg"}
          alt={isAdmin ? "Students at the campus gate" : "Students studying together"}
        />
        <div className="portal-hero-shade" />
        <div className="page-header portal-hero-content">
          <div>
            <p className="eyebrow">{isAdmin ? "Admin portal" : "Student portal"}</p>
            <h1>{isAdmin ? "All complaints" : "Submitted complaints"}</h1>
            <p className="muted">
              {isAdmin
                ? "Filter the register, then open a case to change its category or status."
                : "Add a complaint, then edit or delete the ones you filed."}
            </p>
          </div>
          {isAdmin ? null : (
            <Link className="button button-primary" to="/complaints/new">
              Add complaint
            </Link>
          )}
        </div>
      </section>
      <div className="filters">
        <div className="tabs" role="tablist" aria-label="Status">
          <button
            type="button"
            className={status === "" ? "is-active" : ""}
            onClick={() => setStatus("")}
          >
            All
          </button>
          {STATUSES.map((item) => (
            <button
              key={item.value}
              type="button"
              className={status === item.value ? "is-active" : ""}
              onClick={() => setStatus(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <form
          className="filter-form"
          onSubmit={(event) => {
            event.preventDefault();
            setSubmittedSearch(search.trim());
          }}
        >
          <MenuSelect
            value={category}
            onChange={setCategory}
            options={[{ value: "", label: "All categories" }, ...CATEGORIES]}
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={isAdmin ? "Search title, reference, or student" : "Search title or reference"}
          />
          <button className="button button-secondary" type="submit">
            Search
          </button>
        </form>
      </div>
      {error ? (
        <p className="banner banner-error" role="alert">
          {error}
        </p>
      ) : null}
      <section className="panel">
        <div className="panel-head">
          <h2>{loading ? "Loading records" : `${complaints.length} record${complaints.length === 1 ? "" : "s"}`}</h2>
        </div>
        {loading ? (
          <p className="muted panel-pad">Loading complaints…</p>
        ) : (
          <ComplaintTable
            complaints={complaints}
            detailBase={isAdmin ? "/admin/complaints" : "/complaints"}
            showStudent={isAdmin}
            onEdit={isAdmin ? undefined : (complaint) => navigate(`/complaints/${complaint.id}/edit`)}
            onDelete={isAdmin ? undefined : setPendingDelete}
          />
        )}
      </section>
      {pendingDelete ? (
        <ConfirmDialog
          title="Delete this complaint?"
          body={`${pendingDelete.reference} — ${pendingDelete.title} will be removed from your record.`}
          confirmLabel="Delete complaint"
          busy={deleting}
          onCancel={() => setPendingDelete(null)}
          onConfirm={confirmDelete}
        />
      ) : null}
    </>
  );
}
