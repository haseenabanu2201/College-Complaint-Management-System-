import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";

export default function Shell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";

  function signOut() {
    logout();
    navigate("/login");
  }

  return (
    <div className="shell">
      <header className="topbar">
        <NavLink to={isAdmin ? "/admin" : "/"} className="brand">
          <span className="brand-mark" aria-hidden="true">
            <span />
          </span>
          <span>
            CampusDesk
            <small>{isAdmin ? "Admin portal" : "Student portal"}</small>
          </span>
        </NavLink>
        <nav className="nav">
          {isAdmin ? (
            <>
              <NavLink to="/admin" end>
                Overview
              </NavLink>
              <NavLink to="/admin/complaints">All complaints</NavLink>
            </>
          ) : (
            <>
              <NavLink to="/" end>
                Overview
              </NavLink>
              <NavLink to="/complaints">My complaints</NavLink>
              <NavLink to="/complaints/new">New complaint</NavLink>
            </>
          )}
        </nav>
        <div className="user-menu">
          <div>
            <strong>{user.full_name}</strong>
            <small>{isAdmin ? "Administrator" : user.student_id}</small>
          </div>
          <button type="button" className="button button-quiet" onClick={signOut}>
            Sign out
          </button>
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
      <footer className="site-foot">
        <span>CampusDesk</span>
        <span>{isAdmin ? "Administration portal" : "Student service portal"}</span>
      </footer>
    </div>
  );
}
