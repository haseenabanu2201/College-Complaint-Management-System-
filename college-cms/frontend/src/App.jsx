import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth";
import Shell from "./components/Shell";
import AdminDashboard from "./pages/AdminDashboard";
import ComplaintDetailPage from "./pages/ComplaintDetailPage";
import ComplaintListPage from "./pages/ComplaintListPage";
import LoginPage from "./pages/LoginPage";
import NewComplaintPage from "./pages/NewComplaintPage";
import RegisterPage from "./pages/RegisterPage";
import StudentDashboard from "./pages/StudentDashboard";

function LoadingScreen() {
  return (
    <div className="loading-screen">
      <span className="loader" aria-hidden="true" />
      <p>Opening CampusDesk…</p>
    </div>
  );
}

function RequireAuth({ role }) {
  const { user, ready } = useAuth();
  if (!ready) {
    return <LoadingScreen />;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (role && user.role !== role) {
    return <Navigate to={user.role === "admin" ? "/admin" : "/"} replace />;
  }
  return <Outlet />;
}

function GuestOnly() {
  const { user, ready } = useAuth();
  if (!ready) {
    return <LoadingScreen />;
  }
  if (user) {
    return <Navigate to={user.role === "admin" ? "/admin" : "/"} replace />;
  }
  return <Outlet />;
}

function HomeRedirect() {
  const { user, ready } = useAuth();
  if (!ready) {
    return <LoadingScreen />;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={user.role === "admin" ? "/admin" : "/"} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route element={<RequireAuth role="student" />}>
        <Route element={<Shell />}>
          <Route path="/" element={<StudentDashboard />} />
          <Route path="/complaints" element={<ComplaintListPage />} />
          <Route path="/complaints/new" element={<NewComplaintPage />} />
          <Route path="/complaints/:id/edit" element={<NewComplaintPage />} />
          <Route path="/complaints/:id" element={<ComplaintDetailPage />} />
        </Route>
      </Route>
      <Route element={<RequireAuth role="admin" />}>
        <Route element={<Shell />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/complaints" element={<ComplaintListPage />} />
          <Route path="/admin/complaints/:id" element={<ComplaintDetailPage />} />
        </Route>
      </Route>
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}
