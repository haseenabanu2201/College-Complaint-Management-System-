import { formatDate } from "../constants";

const STEPS = [
  { key: "pending", label: "Submitted", field: "submitted_at" },
  { key: "in_progress", label: "In progress", field: "in_progress_at" },
  { key: "resolved", label: "Resolved", field: "resolved_at" },
];

const ORDER = {
  pending: 0,
  in_progress: 1,
  resolved: 2,
};

export default function StatusTracker({ complaint }) {
  const current = ORDER[complaint.status] ?? 0;

  return (
    <ol className="tracker">
      {STEPS.map((step, index) => {
        let state = "upcoming";
        if (index < current) {
          state = "done";
        } else if (index === current) {
          state = "current";
        }
        const stamp = complaint[step.field];
        return (
          <li key={step.key} className={state}>
            <span>{step.label}</span>
            <small>{stamp ? formatDate(stamp) : state === "upcoming" ? "Waiting" : "—"}</small>
          </li>
        );
      })}
    </ol>
  );
}
