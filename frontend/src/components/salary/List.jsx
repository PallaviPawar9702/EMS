import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import DataTable from "react-data-table-component";
import { Link } from "react-router-dom";
import { FaCalculator, FaMoneyBillWave, FaUsers } from "react-icons/fa";
import formatCurrency from "../../utils/formatCurrency";
import { calculateEmployeeCompensationMetrics } from "../../utils/salaryMetrics";
import LoadingState from "../ui/LoadingState";
import PageHeader from "../ui/PageHeader";
import StatCard from "../ui/StatCard";

const employeeCompensationColumns = [
  {
    name: "Employee",
    selector: (row) => row.employeeName,
    sortable: true,
    minWidth: "220px",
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
          <small>{row.email}</small>
        </span>
      </div>
    ),
  },
  { name: "Employee ID", selector: (row) => row.employeeNumber, sortable: true, minWidth: "140px" },
  { name: "Department", selector: (row) => row.department, sortable: true, minWidth: "160px" },
  { name: "Salary", selector: (row) => row.salary, sortable: true, minWidth: "140px", cell: (row) => <strong className="salary-net">{formatCurrency(row.salary)}</strong> },
];

const SalaryList = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get("http://localhost:3000/api/employee", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      setEmployees(
        (response.data.employees || []).map((employee) => ({
          _id: employee._id,
          employeeName: employee.userId?.name || "Name unavailable",
          email: employee.userId?.email || "",
          profileImage: employee.userId?.profileImage
            ? `http://localhost:3000/${employee.userId.profileImage}`
            : "",
          employeeNumber: employee.employeeId || "—",
          department: employee.department?.dep_name || "Unassigned",
          salary: Number(employee.salary || 0),
        }))
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.error ||
          requestError.message ||
          "Unable to load employee compensation."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const { totalSalary, employeeCount, averageSalary } =
    calculateEmployeeCompensationMetrics(employees);

  if (loading) {
    return <main className="page-content"><LoadingState label="Loading employee compensation..." /></main>;
  }

  if (error) {
    return (
      <main className="page-content">
        <PageHeader
          eyebrow="Compensation"
          title="Employee compensation"
          description="Review each employee's assigned salary."
        />
        <div className="error-state" role="alert">
          <div>
            <p className="mb-3">{error}</p>
            <button type="button" className="btn btn-secondary" onClick={fetchEmployees}>Try again</button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page-content">
      <PageHeader
        eyebrow="Compensation"
        title="Employee compensation"
        description="Review each employee's assigned salary."
        actions={<Link className="btn btn-primary" to="/admin-dashboard/add-employee">Add employee</Link>}
      />
      <section className="stat-grid salary-stat-grid mb-6" aria-label="Salary overview">
        <StatCard icon={<FaMoneyBillWave />} label="Total salary" value={formatCurrency(totalSalary)} caption="Across current employees" tone="green" />
        <StatCard icon={<FaUsers />} label="Employee records" value={employeeCount} caption="Current employee profiles" tone="purple" />
        <StatCard icon={<FaCalculator />} label="Average salary" value={formatCurrency(averageSalary)} caption="Per employee" tone="cyan" />
      </section>
      <section className="table-card">
        <div className="table-toolbar">
          <div>
            <h2 className="section-title mb-1">Employee compensation</h2>
            <p className="toolbar-caption">
              {employees.length} employee profiles · Assigned salary, not payment history · INR
            </p>
          </div>
        </div>
        {employees.length ? (
          <DataTable
            columns={employeeCompensationColumns}
            data={employees}
            pagination
            paginationPerPage={10}
            paginationRowsPerPageOptions={[10, 25, 50]}
            responsive
            highlightOnHover
            persistTableHead
            noHeader
          />
        ) : (
          <div className="empty-state">No employee compensation has been added yet.</div>
        )}
      </section>
    </main>
  );
};

export default SalaryList;
