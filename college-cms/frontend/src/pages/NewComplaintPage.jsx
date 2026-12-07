import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, errorMessage, fieldErrors } from "../api";
import Field from "../components/Field";
import { CATEGORY_IMAGES } from "../campus";
import { CATEGORIES } from "../constants";

export default function NewComplaintPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const editing = Boolean(id);
  const [category, setCategory] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(editing);

  useEffect(() => {
    if (!id) {
      return undefined;
    }
    let active = true;
    api
      .get(`/complaints/${id}/`)
      .then((response) => {
        if (!active) {
          return;
        }
        setCategory(response.data.category);
        setTitle(response.data.title);
        setDescription(response.data.description);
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
  }, [id]);

  async function onSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!category) {
      nextErrors.category = "Select a category.";
    }
    if (title.trim().length < 5) {
      nextErrors.title = "Title must be at least 5 characters.";
    }
    if (description.trim().length < 20) {
      nextErrors.description = "Describe the issue in at least 20 characters.";
    }
    setErrors(nextErrors);
    setError("");
    if (Object.keys(nextErrors).length) {
      return;
    }

    setBusy(true);
    try {
      const payload = {
        category,
        title: title.trim(),
        description: description.trim(),
      };
      const { data } = editing
        ? await api.patch(`/complaints/${id}/`, payload)
        : await api.post("/complaints/", payload);
      navigate(`/complaints/${data.id}`);
    } catch (err) {
      const fields = fieldErrors(err);
      setErrors(fields);
      setError(Object.keys(fields).length ? "" : errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section className="portal-hero portal-hero-slim">
        <img src="/campus/lab.jpg" alt="College laboratory" />
        <div className="portal-hero-shade" />
        <div className="page-header portal-hero-content">
          <div>
            <p className="eyebrow">Student portal</p>
            <h1>{editing ? "Edit your complaint" : "Report a campus issue"}</h1>
            <p className="muted">
              {editing
                ? "Update the category, title, or description. Status stays with the college office."
                : "Choose the service involved, then write a title and a description the office can act on."}
            </p>
          </div>
        </div>
      </section>
      <form className="panel form-panel" onSubmit={onSubmit}>
        {loading ? <p className="muted">Loading complaint…</p> : null}
        {error ? (
          <p className="banner banner-error" role="alert">
            {error}
          </p>
        ) : null}
        <fieldset className="category-field">
          <legend>Category</legend>
          <div className="category-grid" role="radiogroup" aria-label="Complaint category">
            {CATEGORIES.map((item) => (
              <button
                key={item.value}
                type="button"
                role="radio"
                aria-checked={category === item.value}
                className={category === item.value ? "category-option is-selected" : "category-option"}
                onClick={() => setCategory(item.value)}
              >
                <img src={CATEGORY_IMAGES[item.value]} alt="" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
          {errors.category ? <small className="field-error">{errors.category}</small> : null}
        </fieldset>
        <Field label="Title" error={errors.title}>
          <input
            value={title}
            maxLength={160}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Short summary of the problem"
          />
        </Field>
        <Field
          label="Description"
          error={errors.description}
          hint="Include the place, what happened, and when it started."
        >
          <textarea
            rows={7}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe the complaint in enough detail for the responsible department."
          />
        </Field>
        <div className="form-actions">
          <button className="button button-primary" type="submit" disabled={busy || loading}>
            {busy ? "Saving…" : editing ? "Save changes" : "Submit complaint"}
          </button>
        </div>
      </form>
    </>
  );
}
