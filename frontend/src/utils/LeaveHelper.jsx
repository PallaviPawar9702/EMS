import { useNavigate } from 'react-router-dom'
import { FaEye } from "react-icons/fa";
import StatusBadge from "../components/ui/StatusBadge";

const formatLeaveDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }) : "—";

export const columns = [
  {
    name: "Employee",
    selector: (row) => row.employeeName,
    sortable: true,
    minWidth: "180px",
    cell: (row) => (
      <div className="table-person">
        <span className="table-person-avatar">
          {row.profileImage ? (
            <img src={row.profileImage} alt="" />
          ) : (
            row.employeeName.slice(0, 1).toUpperCase()
          )}
        </span>
        <span className="table-person-copy">
          <strong>{row.employeeName}</strong>
          <small>{row.employeeId}</small>
        </span>
      </div>
    ),
  },
  {
    name: "Department",
    selector: (row) => row.department,
    sortable: true,
    minWidth: "145px",
  },
  {
    name: "Leave type",
    selector: (row) => row.leaveType,
    sortable: true,
    minWidth: "130px",
  },
  {
    name: "Dates",
    selector: (row) => row.startDate,
    minWidth: "170px",
    cell: (row) => (
      <span className="table-date-range">
        {formatLeaveDate(row.startDate)} <span>to</span> {formatLeaveDate(row.endDate)}
      </span>
    ),
  },
  {
    name: "Days",
    selector: (row) => row.days,
    sortable: true,
    width: "80px",
  },
  {
    name: "Reason",
    selector: (row) => row.reason,
    minWidth: "190px",
    wrap: true,
  },
  {
    name: "Status",
    selector: (row) => row.status,
    width: "130px",
    cell: (row) => <StatusBadge status={row.status} />,
  },
  {
    name: "Action",
    selector: (row) => row.action,
    width: "90px",
    right: true,
  },
];

export const LeaveButtons = ({Id}) => {
  const navigate = useNavigate();

  const handleView = (id) => {
    navigate(`/admin-dashboard/leaves/${id}`);
  };
  return (
    <button
    type="button"
    className="table-action"
    aria-label="View leave request"
    title="View leave request"
    onClick={() => handleView(Id)}>
    <FaEye />
    </button>
  )
}

