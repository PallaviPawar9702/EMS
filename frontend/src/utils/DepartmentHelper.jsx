import axios from "axios";
import { FaPencilAlt, FaTrashAlt } from "react-icons/fa";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import { useToast } from "../context/toastContext";

export const columns = [
  {
    name: "Department",
    selector: (row) => row.dep_name,
    sortable: true,
    minWidth: "200px",
    cell: (row) => (
      <div className="department-cell">
        <span className="department-cell-mark" aria-hidden="true">
          {row.dep_name.slice(0, 1).toUpperCase()}
        </span>
        <strong>{row.dep_name}</strong>
      </div>
    ),
  },
  {
    name: "Description",
    selector: (row) => row.description,
    minWidth: "280px",
    wrap: true,
  },
  {
    name: "Employees",
    selector: (row) => row.employeeCount,
    sortable: true,
    minWidth: "120px",
  },
  {
    name: "Action",
    selector: (row) => row.action,
    minWidth: "160px",
    right: true,
  },
];

export const DepartmentButtons = ({ Id, onDepartmentDelete }) => {
  const navigate = useNavigate();
  const pushToast = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setDeleting(true);
    setError("");
    try {
      const response = await axios.delete(
        `http://localhost:3000/api/department/${Id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        setConfirmOpen(false);
        pushToast("Department deleted.");
        onDepartmentDelete();
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.error ||
          requestError.message ||
          "Unable to delete department."
      );
    } finally {
      setDeleting(false);
    }
  };
  return (
    <>
      <div className="table-actions">
        <button
          type="button"
          className="table-action"
          aria-label="Edit department"
          title="Edit department"
          onClick={() => navigate(`/admin-dashboard/department/${Id}`)}
        >
          <FaPencilAlt />
        </button>
        <button
          type="button"
          className="table-action danger"
          aria-label="Delete department"
          title="Delete department"
          onClick={() => setConfirmOpen(true)}
        >
          <FaTrashAlt />
        </button>
      </div>
      {error && <span className="action-error" role="alert">{error}</span>}
      {confirmOpen && (
        <ConfirmDialog
          title="Delete this department?"
          message="Employees in this department and their leave and salary records will also be deleted."
          confirmLabel="Delete department"
          tone="danger"
          busy={deleting}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={handleDelete}
        />
      )}
    </>
  );
};
