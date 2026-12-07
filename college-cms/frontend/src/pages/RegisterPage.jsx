import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, errorMessage, fieldErrors } from "../api";
import { DEPARTMENTS } from "../constants";
import Field from "../components/Field";
import MenuSelect from "../components/MenuSelect";

const EMPTY = {
  full_name: "",
  email: "",
  student_id: "",
  department: "",
  phone: "",
  password: "",
  confirm: "",
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    const nextErrors = {};
    if (form.full_name.trim().length < 3) {
      nextErrors.full_name = "Enter your full name.";
    }
    if (form.password.length < 8) {
      nextErrors.password = "Use at least 8 characters.";
    }
    if (form.password !== form.confirm) {
      nextErrors.confirm = "Passwords do not match.";
    }
    if (!form.department) {
      nextErrors.department = "Select a department.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      return;
    }

    setBusy(true);
    try {
      await api.post("/auth/register/", {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        student_id: form.student_id.trim(),
        department: form.department,
        phone: form.phone.trim(),
        password: form.password,
      });
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      const fields = fieldErrors(err);
      setErrors(fields);
      setError(Object.keys(fields).length ? "" : errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-screen">
      <section className="auth-panel">
        <img className="auth-bg" src="/campus/library.jpg" alt="" />
        <div className="auth-shade" />
        <span className="orb orb-a" aria-hidden="true" />
        <span className="orb orb-b" aria-hidden="true" />
        <div className="auth-copy">
          <p className="eyebrow">Student registration</p>
          <h1>Open a complaint record in your name.</h1>
          <p className="lede">
            Registration is for students. Administrator accounts are issued by the college office.
          </p>
          <div className="auth-mosaic">
            <figure>
              <img src="/campus/students.jpg" alt="Students collaborating" />
              <figcaption>Student life</figcaption>
            </figure>
            <figure>
              <img src="/campus/archway.jpg" alt="Students walking through a campus archway" />
              <figcaption>Campus gate</figcaption>
            </figure>
            <figure>
              <img src="/campus/lab.jpg" alt="Engineering laboratory" />
              <figcaption>Laboratories</figcaption>
            </figure>
            <figure>
              <img src="/campus/walkway.jpg" alt="Campus walkway" />
              <figcaption>Pathways</figcaption>
            </figure>
          </div>
        </div>
      </section>
      <section className="auth-main">
        <form className="auth-card auth-card-wide" onSubmit={onSubmit}>
          <h2>Create student account</h2>
          {error ? (
            <p className="banner banner-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="form-grid">
            <Field label="Full name" error={errors.full_name}>
              <input
                value={form.full_name}
                onChange={(event) => update("full_name", event.target.value)}
                autoComplete="name"
                required
              />
            </Field>
            <Field label="Student ID" error={errors.student_id} hint="Letters, numbers, or hyphens.">
              <input
                value={form.student_id}
                onChange={(event) => update("student_id", event.target.value)}
                autoComplete="off"
                required
              />
            </Field>
            <Field label="Email" error={errors.email}>
              <input
                type="email"
                value={form.email}
                onChange={(event) => update("email", event.target.value)}
                autoComplete="email"
                required
              />
            </Field>
            <MenuSelect
              label="Department"
              value={form.department}
              onChange={(value) => update("department", value)}
              options={[{ value: "", label: "Select department" }, ...DEPARTMENTS.map((department) => ({ value: department, label: department }))]}
            />
            {errors.department ? <small className="field-error menu-field-error">{errors.department}</small> : null}
            <Field label="Phone" error={errors.phone} hint="Optional.">
              <input
                value={form.phone}
                onChange={(event) => update("phone", event.target.value)}
                autoComplete="tel"
              />
            </Field>
            <Field label="Password" error={errors.password} hint="At least 8 characters, not only numbers.">
              <input
                type="password"
                value={form.password}
                onChange={(event) => update("password", event.target.value)}
                autoComplete="new-password"
                required
              />
            </Field>
            <Field label="Confirm password" error={errors.confirm}>
              <input
                type="password"
                value={form.confirm}
                onChange={(event) => update("confirm", event.target.value)}
                autoComplete="new-password"
                required
              />
            </Field>
          </div>
          <button className="button button-primary" type="submit" disabled={busy}>
            {busy ? "Creating account…" : "Create account"}
          </button>
          <p className="form-foot">
            Already registered? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </section>
    </div>
  );
}
