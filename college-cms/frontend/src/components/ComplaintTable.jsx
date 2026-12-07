import { useNavigate } from "react-router-dom";
import { formatDate } from "../constants";
import StatusPill from "./StatusPill";

export default function ComplaintTable({ complaints, detailBase, showStudent, onEdit, onDelete }) {
  const navigate = useNavigate();

  if (!complaints.length) {
    return (
      <div className="empty">
        <p>No complaints match this view.</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Reference</th>
            <th>Complaint</th>
            {showStudent ? <th>Student</th> : null}
            <th>Category</th>
            <th>Submitted</th>
            <th>Status</th>
            {onEdit || onDelete ? <th>Actions</th> : null}
          </tr>
        </thead>
        <tbody>
          {complaints.map((complaint) => (
            <tr
              key={complaint.id}
              onClick={() => navigate(`${detailBase}/${complaint.id}`)}
            >
              <td className="mono">{complaint.reference}</td>
              <td>
                <a
                  href={`${detailBase}/${complaint.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    navigate(`${detailBase}/${complaint.id}`);
                  }}
                >
                  {complaint.title}
                </a>
              </td>
              {showStudent ? (
                <td>
                  <strong>{complaint.student.full_name}</strong>
                  <small>{complaint.student.student_id || complaint.student.email}</small>
                </td>
              ) : null}
              <td>{complaint.category_label}</td>
              <td>{formatDate(complaint.submitted_at)}</td>
              <td>
                <StatusPill status={complaint.status} label={complaint.status_label} />
              </td>
              {onEdit || onDelete ? (
                <td>
                  <div className="row-actions">
                    {onEdit ? (
                      <button
                        type="button"
                        className="button button-secondary button-small"
                        onClick={(event) => {
                          event.stopPropagation();
                          onEdit(complaint);
                        }}
                      >
                        Edit
                      </button>
                    ) : null}
                    {onDelete ? (
                      <button
                        type="button"
                        className="button button-danger button-small"
                        onClick={(event) => {
                          event.stopPropagation();
                          onDelete(complaint);
                        }}
                      >
                        Delete
                      </button>
                    ) : null}
                  </div>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
