import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { errorMessage } from "../api";
import { useAuth } from "../auth";
import { CAMPUS_SCENES } from "../campus";
import Field from "../components/Field";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const registered = location.state?.registered;

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const user = await login(email.trim(), password);
      navigate(user.role === "admin" ? "/admin" : "/", { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-screen">
      <section className="auth-panel">
        <img className="auth-bg" src="/campus/campus-hall.jpg" alt="" />
        <div className="auth-shade" />
        <span className="orb orb-a" aria-hidden="true" />
        <span className="orb orb-b" aria-hidden="true" />
        <div className="auth-copy">
          <p className="eyebrow">College IT service desk</p>
          <h1>Campus issues, tracked from report to resolution.</h1>
          <p className="lede">
            Students file categorised complaints. The college office reviews every case,
            updates status, and records the outcome.
          </p>
          <ul>
            <li>Student portal for filing and live status tracking.</li>
            <li>Admin portal for category, notes, and closure.</li>
            <li>Each case keeps its reference, date, and office note.</li>
          </ul>
          <div className="auth-mosaic">
            {CAMPUS_SCENES.slice(1, 5).map((scene) => (
              <figure key={scene.src}>
                <img src={scene.src} alt={scene.title} />
                <figcaption>{scene.title}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
      <section className="auth-main">
        <form className="auth-card" onSubmit={onSubmit}>
          <h2>Sign in</h2>
          <p className="muted">Use your college email to open the complaint desk.</p>
          {registered ? (
            <p className="banner banner-success" role="status">
              Account created. Sign in with the email and password you just registered.
            </p>
          ) : null}
          {error ? (
            <p className="banner banner-error" role="alert">
              {error}
            </p>
          ) : null}
          <Field label="Email">
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </Field>
          <Field label="Password">
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </Field>
          <button className="button button-primary" type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
          <p className="form-foot">
            New student? <Link to="/register">Create an account</Link>
          </p>
        </form>
        <aside className="demo-card">
          <p className="eyebrow">Demonstration access</p>
          <dl>
            <div>
              <dt>Administrator</dt>
              <dd>registrar@campusdesk.edu</dd>
              <dd>Admin@12345</dd>
            </div>
            <div>
              <dt>Student</dt>
              <dd>aisha.rahman@campusdesk.edu</dd>
              <dd>Student@12345</dd>
            </div>
          </dl>
        </aside>
      </section>
    </div>
  );
}
