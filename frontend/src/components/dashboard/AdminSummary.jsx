import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  FaBuilding,
  FaCalendarAlt,
  FaMoneyBillWave,
  FaUsers,
} from "react-icons/fa";
import LoadingState from "../ui/LoadingState";
import PageHeader from "../ui/PageHeader";
import StatCard from "../ui/StatCard";
import StatusBadge from "../ui/StatusBadge";
import formatCurrency from "../../utils/formatCurrency";
import { calculateEmployeeCompensationMetrics } from "../../utils/salaryMetrics";

const API = "http://localhost:3000/api";

const getMonthlyEmployeeGrowth = (employees) =>
  Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));
    const count = employees.filter((employee) => {
      const createdAt = new Date(employee.createdAt);
      return (
        createdAt.getFullYear() === date.getFullYear() &&
        createdAt.getMonth() === date.getMonth()
      );
    }).length;
    return {
      label: date.toLocaleDateString("en-IN", { month: "short" }),
      count,
    };
  });

const AdminSummary = () => {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    const headers = {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    };

    try {
      const [
        summaryResponse,
        employeesResponse,
        departmentsResponse,
        leavesResponse,
      ] = await Promise.all([
        axios.get(`${API}/dashboard/summary`, { headers }),
        axios.get(`${API}/employee`, { headers }),
        axios.get(`${API}/department`, { headers }),
        axios.get(`${API}/leave`, { headers }),
      ]);

      const employees = employeesResponse.data.employees || [];
      const departments = departmentsResponse.data.departments || [];
      const leaves = leavesResponse.data.leaves || [];
      const compensationMetrics =
        calculateEmployeeCompensationMetrics(employees);
      const departmentCounts = departments.map((department) => ({
        ...department,
        employeeCount: employees.filter(
          (employee) => employee.department?._id === department._id
        ).length,
      }));
      const leaveCounts = leaves.reduce(
        (counts, leave) => {
          const status = leave.status || "Pending";
          counts[status] = (counts[status] || 0) + 1;
          return counts;
        },
        { Pending: 0, Approved: 0, Rejected: 0 }
      );

      setDashboard({
        summary: summaryResponse.data,
        employees: [...employees].sort(
          (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        ),
        departments: departmentCounts,
        leaves: [...leaves].sort(
          (a, b) => new Date(b.appliedAt || 0) - new Date(a.appliedAt || 0)
        ),
        leaveCounts,
        compensationMetrics,
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.error ||
          requestError.message ||
          "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return <main className="page-content"><LoadingState label="Loading dashboard data..." /></main>;
  }

  if (error) {
    return (
      <main className="page-content">
        <PageHeader title="Dashboard" description="Your workforce at a glance." />
        <div className="error-state" role="alert">
          <div>
            <p className="mb-3">{error}</p>
            <button type="button" className="btn btn-secondary" onClick={fetchDashboard}>
              Try again
            </button>
          </div>
        </div>
      </main>
    );
  }

  const { summary, employees, departments, leaves, leaveCounts, compensationMetrics } = dashboard;
  const maxDepartmentCount = Math.max(
    1,
    ...departments.map((department) => department.employeeCount)
  );
  const monthlyGrowth = getMonthlyEmployeeGrowth(employees);
  const maxMonthlyGrowth = Math.max(1, ...monthlyGrowth.map(({ count }) => count));
  const statusTotal = pendingCount(leaveCounts);
  const pendingStop = statusTotal ? (leaveCounts.Pending / statusTotal) * 100 : 0;
  const approvedStop = statusTotal
    ? pendingStop + (leaveCounts.Approved / statusTotal) * 100
    : 0;
  const leaveStatusBackground = statusTotal
    ? `conic-gradient(#f59e0b 0 ${pendingStop}%, #10b981 ${pendingStop}% ${approvedStop}%, #ef4444 ${approvedStop}% 100%)`
    : "conic-gradient(#e9edf5 0 100%)";

  return (
    <main className="page-content">
      <PageHeader
        eyebrow="Overview"
        title="Dashboard"
        description="Workforce and people operations at a glance."
        actions={
          <>
            <Link className="btn btn-secondary" to="/admin-dashboard/add-department">Add department</Link>
            <Link className="btn btn-primary" to="/admin-dashboard/add-employee">Add employee</Link>
          </>
        }
      />

      <section className="stat-grid" aria-label="Workforce statistics">
        <StatCard
          icon={<FaUsers />}
          label="Employee records"
          value={summary.totalEmployees}
          caption="Across all departments"
        />
        <StatCard
          icon={<FaBuilding />}
          label="Departments"
          value={summary.totalDepartments}
          caption="Across your organization"
          tone="purple"
        />
        <StatCard
          icon={<FaCalendarAlt />}
          label="Pending leave"
          value={leaveCounts.Pending}
          caption="Awaiting a decision"
          tone="cyan"
        />
        <StatCard
          icon={<FaMoneyBillWave />}
          label="Total salary"
          value={formatCurrency(compensationMetrics.totalSalary)}
          caption="Across current employees"
          tone="amber"
        />
      </section>

      <section className="dashboard-grid dashboard-grid-main mt-6">
        <article className="content-card">
          <div className="section-heading-row">
            <div>
              <p className="page-eyebrow">Organization</p>
              <h2 className="section-title">Department distribution</h2>
            </div>
            <span className="quiet-count">{employees.length} employees</span>
          </div>
          {departments.length ? (
            <div className="department-chart">
              {departments.map((department) => (
                <div className="department-chart-row" key={department._id}>
                  <div className="department-chart-meta">
                    <span>{department.dep_name}</span>
                    <strong>{department.employeeCount}</strong>
                  </div>
                  <div
                    className="chart-track"
                    role="img"
                    aria-label={`${department.dep_name}: ${department.employeeCount} employees`}
                  >
                    <span
                      className="chart-fill"
                      style={{
                        width: `${(department.employeeCount / maxDepartmentCount) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-inline">No departments have been added yet.</p>
          )}
        </article>

        <article className="content-card payroll-card">
          <p className="page-eyebrow">Compensation</p>
          <h2 className="section-title">Employee compensation</h2>
          <p className="payroll-total">{formatCurrency(compensationMetrics.totalSalary)}</p>
          <p className="muted-copy">Across current employee profiles</p>
          <div className="payroll-divider" />
          <div className="payroll-detail">
            <span>Average salary</span>
            <strong>{formatCurrency(compensationMetrics.averageSalary)}</strong>
          </div>
          <div className="payroll-detail">
            <span>Employee records</span>
            <strong>{compensationMetrics.employeeCount}</strong>
          </div>
          <Link className="inline-link" to="/admin-dashboard/salary">
            View employee compensation
          </Link>
        </article>
      </section>

      <section className="analytics-grid mt-6" aria-label="People analytics">
        <article className="content-card analytics-card">
          <p className="page-eyebrow">Growth</p>
          <h2 className="section-title">Employee records added</h2>
          {employees.length ? (
            <div className="bar-chart" role="img" aria-label="Employee records added in the last six months">
              {monthlyGrowth.map(({ label, count }) => (
                <div className="bar-chart-column" key={label}>
                  <div className="bar-chart-value">
                    <span
                      title={`${count} employee records`}
                      style={{
                        height: count
                          ? `${Math.max(8, (count / maxMonthlyGrowth) * 100)}%`
                          : "0",
                      }}
                    />
                  </div>
                  <small>{label}<br />{count}</small>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-inline">No employee records to chart.</p>
          )}
        </article>
        <article className="content-card analytics-card">
          <p className="page-eyebrow">Time off</p>
          <h2 className="section-title">Leave request status</h2>
          {leaves.length ? (
            <div className="distribution-layout">
              <div
                className="status-donut"
                style={{ background: leaveStatusBackground }}
                role="img"
                aria-label={`${leaveCounts.Pending} pending, ${leaveCounts.Approved} approved, ${leaveCounts.Rejected} rejected`}
              />
              <div className="distribution-legend">
                <div className="distribution-legend-row"><span className="legend-swatch legend-pending" />Pending<strong>{leaveCounts.Pending}</strong></div>
                <div className="distribution-legend-row"><span className="legend-swatch legend-approved" />Approved<strong>{leaveCounts.Approved}</strong></div>
                <div className="distribution-legend-row"><span className="legend-swatch legend-rejected" />Rejected<strong>{leaveCounts.Rejected}</strong></div>
              </div>
            </div>
          ) : (
            <p className="empty-inline">No leave requests have been submitted.</p>
          )}
          <Link className="inline-link" to="/admin-dashboard/leaves">Review requests</Link>
        </article>
      </section>

      <section className="dashboard-grid dashboard-grid-recent mt-6">
        <article className="content-card">
          <div className="section-heading-row">
            <div>
              <p className="page-eyebrow">Latest additions</p>
              <h2 className="section-title">Recent employees</h2>
            </div>
            <Link className="inline-link" to="/admin-dashboard/employees">View all</Link>
          </div>
          {employees.length ? (
            <div className="activity-list">
              {employees.slice(0, 5).map((employee) => (
                <div className="activity-row" key={employee._id}>
                  <span className="activity-avatar">
                    {(employee.userId?.name || "E").slice(0, 1).toUpperCase()}
                  </span>
                  <div className="activity-copy">
                    <strong>{employee.userId?.name || "Employee"}</strong>
                    <span>{employee.department?.dep_name || "No department"}</span>
                  </div>
                  <span className="activity-date">
                    {employee.createdAt
                      ? new Date(employee.createdAt).toLocaleDateString("en-IN")
                      : "—"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-inline">No employee records to show.</p>
          )}
        </article>

        <article className="content-card">
          <div className="section-heading-row">
            <div>
              <p className="page-eyebrow">People operations</p>
              <h2 className="section-title">Recent leave requests</h2>
            </div>
            <Link className="inline-link" to="/admin-dashboard/leaves">Review leaves</Link>
          </div>
          {leaves.length ? (
            <div className="activity-list">
              {leaves.slice(0, 5).map((leave) => (
                <div className="activity-row" key={leave._id}>
                  <span className="activity-avatar leave-avatar">
                    {(leave.employeeId?.userId?.name || "E").slice(0, 1).toUpperCase()}
                  </span>
                  <div className="activity-copy">
                    <strong>{leave.employeeId?.userId?.name || "Employee"}</strong>
                    <span>{leave.leaveType}</span>
                  </div>
                  <StatusBadge status={leave.status} />
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-inline">No leave requests have been submitted.</p>
          )}
        </article>
      </section>
    </main>
  );
};

export default AdminSummary;

function pendingCount(counts) {
  return counts.Pending + counts.Approved + counts.Rejected;
}
