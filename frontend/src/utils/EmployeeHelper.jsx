import axios from "axios";
import { useState } from "react";
import { FaCalendarAlt, FaEye, FaMoneyBillWave, FaPencilAlt, FaTrashAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import formatCurrency from "./formatCurrency";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import { useToast } from "../context/toastContext";

export const columns = [
  {
    name: "Employee",
    selector: (row) => row.name,
    sortable: true,
    minWidth: "220px",
    cell: (row) => (
      <div className="table-person">
        <span className="table-person-avatar">
          {row.profileImage ? (
            <img src={row.profileImage} alt="" />
          ) : (
            (row.name || "E").slice(0, 1).toUpperCase()
          )}
        </span>
        <span className="table-person-copy">
          <strong>{row.name}</strong>
        </span>
      </div>
    ),
  },
  {
    name: "Email",
    selector: (row) => row.email,
    sortable: true,
    minWidth: "210px",
  },
  {
    name: "Employee ID",
    selector: (row) => row.employeeId,
    sortable: true,
    minWidth: "120px",
  },
  {
    name: "Department",
    selector: (row) => row.dep_name,
    sortable: true,
    minWidth: "145px",
  },
  { name: "Designation", selector: (row) => row.designation, sortable: true, minWidth: "140px" },
  {
    name: "Added",
    selector: (row) => row.addedAt,
    sortable: true,
    minWidth: "120px",
  },
  {
    name: "Salary",
    selector: (row) => row.salary,
    cell: (row) => formatCurrency(row.salary),
    sortable: true,
    minWidth: "125px",
    right: true,
  },
  {
    name: "Action",
    selector: (row) => row.action,
    minWidth: "245px",
    right: true,
  },
];


export const fetchDepartments = async () => {
  let departments
  try {
    const response = await axios.get("http://localhost:3000/api/department", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    if (response.data.success) {
      departments = response.data.departments
    }
  } catch (error) {
    if (error.response && !error.response.data.success) {
      alert(error.response.data.error);
    }
  }
  return departments
};

//employees for salary form
export const getEmployees = async (id) => {
  let employees;
  try {
    const response = await axios.get(`http://localhost:3000/api/employee/department/${id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    if (response.data.success) {
      employees = response.data.employees
    }
  } catch (error) {
    if (error.response && !error.response.data.success) {
      alert(error.response.data.error);
    }
  }
  return employees
};

export const EmployeeButtons = ({ Id, onEmployeeDelete }) => {
  const navigate = useNavigate();
  const pushToast = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setDeleting(true);
    setError("");
    try {
      await axios.delete(`http://localhost:3000/api/employee/${Id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      setConfirmOpen(false);
      pushToast("Employee deleted.");
      onEmployeeDelete();
    } catch (requestError) {
      setError(
        requestError.response?.data?.error ||
          requestError.message ||
          "Unable to delete employee."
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
          aria-label="View employee"
          title="View"
          onClick={() => navigate(`/admin-dashboard/employees/${Id}`)}
        >
          <FaEye />
        </button>
        <button
          type="button"
          className="table-action"
          aria-label="Edit employee"
          title="Edit"
          onClick={() => navigate(`/admin-dashboard/employees/edit/${Id}`)}
        >
          <FaPencilAlt />
        </button>
        <button
          type="button"
          className="table-action"
          aria-label="View salary history"
          title="Salary"
          onClick={() => navigate(`/admin-dashboard/employees/salary/${Id}`)}
        >
          <FaMoneyBillWave />
        </button>
        <button
          type="button"
          className="table-action"
          aria-label="View employee leave"
          title="Leave"
          onClick={() => navigate(`/admin-dashboard/employees/leaves/${Id}`)}
        >
          <FaCalendarAlt />
        </button>
        <button
          type="button"
          className="table-action danger"
          aria-label="Delete employee"
          title="Delete"
          onClick={() => setConfirmOpen(true)}
        >
          <FaTrashAlt />
        </button>
      </div>
      {error && <span className="action-error" role="alert">{error}</span>}
      {confirmOpen && (
        <ConfirmDialog
          title="Delete this employee?"
          message="The employee account, profile, salary records, and leave requests will be permanently deleted."
          confirmLabel="Delete employee"
          tone="danger"
          busy={deleting}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={handleDelete}
        />
      )}
    </>
  );
};

