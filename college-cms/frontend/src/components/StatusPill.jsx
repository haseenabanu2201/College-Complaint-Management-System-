const LABELS = {
  pending: "Pending",
  in_progress: "In progress",
  resolved: "Resolved",
};

export default function StatusPill({ status, label }) {
  return <span className={`pill pill-${status}`}>{label || LABELS[status] || status}</span>;
}
