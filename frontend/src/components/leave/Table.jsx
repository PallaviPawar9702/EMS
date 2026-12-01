import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaCalendarAlt,
  FaCheckCircle,
  FaClock,
  FaDownload,
  FaFileAlt,
} from "react-icons/fa";
import { LeaveButtons, columns } from "../../utils/LeaveHelper";
import DataTable from "react-data-table-component";
import axios from "axios";
import exportCsv from "../../utils/exportCsv";
import LoadingState from "../ui/LoadingState";
import PageHeader from "../ui/PageHeader";
import StatCard from "../ui/StatCard";

const getLeaveDays = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const startDay = Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate());
  const endDay = Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate());
  const days = Math.round((endDay - startDay) / 86400000) + 1;
  return Number.isFinite(days) ? Math.max(days, 1) : 1;
};

const getMonthBuckets = (leaves) =>
  Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));
    const year = date.getFullYear();
    const month = date.getMonth();
    const count = leaves.filter((leave) => {
      const appliedAt = new Date(leave.appliedAt);
      return appliedAt.getFullYear() === year && appliedAt.getMonth() === month;
    }).length;
    return {
      label: date.toLocaleDateString("en-IN", { month: "short" }),
      count,
    };
  });

const LeaveTable = () => {
  const [leaves, setLeaves] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLeaves = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get("http://localhost:3000/api/leave", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      const rows = (response.data.leaves || []).map((leave) => {
        const employee = leave.employeeId || {};
        const user = employee.userId || {};
        return {
          _id: leave._id,
          employeeId: employee.employeeId || "—",
          employeeName: user.name || "Employee",
          profileImage: user.profileImage
            ? `http://localhost:3000/${user.profileImage}`
            : "",
          department: employee.department?.dep_name || "Unassigned",
          departmentId: employee.department?._id || "",
          leaveType: leave.leaveType,
          startDate: leave.startDate,
          endDate: leave.endDate,
          days: getLeaveDays(leave.startDate, leave.endDate),
          reason: leave.reason || "—",
          status: leave.status || "Pending",
          action: <LeaveButtons Id={leave._id} />,
          appliedAt: leave.appliedAt,
        };
      });
      setLeaves(rows);
    } catch (requestError) {
      setError(
        requestError.response?.data?.error ||
          requestError.message ||
          "Unable to load leave requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  const filteredLeaves = useMemo(() => {
    const query = search.trim().toLowerCase();
    return leaves.filter((leave) => {
      const matchesSearch = [
        leave.employeeName,
        leave.employeeId,
        leave.department,
        leave.leaveType,
        leave.reason,
      ].join(" ").toLowerCase().includes(query);
      const matchesStatus = statusFilter === "All" || leave.status === statusFilter;
      const matchesDepartment =
        !departmentFilter || leave.departmentId === departmentFilter;
      const matchesType = !typeFilter || leave.leaveType === typeFilter;
      const startDay = new Date(leave.startDate).toISOString().slice(0, 10);
      const endDay = new Date(leave.endDate).toISOString().slice(0, 10);
      const matchesFrom = !fromDate || endDay >= fromDate;
      const matchesTo = !toDate || startDay <= toDate;
      return (
        matchesSearch &&
        matchesStatus &&
        matchesDepartment &&
        matchesType &&
        matchesFrom &&
        matchesTo
      );
    });
  }, [departmentFilter, fromDate, leaves, search, statusFilter, toDate, typeFilter]);

  const pending = leaves.filter((leave) => leave.status === "Pending").length;
  const approved = leaves.filter((leave) => leave.status === "Approved").length;
  const rejected = leaves.filter((leave) => leave.status === "Rejected").length;
  const totalStatuses = pending + approved + rejected;
  const pendingStop = totalStatuses ? (pending / totalStatuses) * 100 : 0;
  const approvedStop = totalStatuses
    ? pendingStop + (approved / totalStatuses) * 100
    : 0;
  const statusBackground = totalStatuses
    ? `conic-gradient(#f59e0b 0 ${pendingStop}%, #10b981 ${pendingStop}% ${approvedStop}%, #ef4444 ${approvedStop}% 100%)`
    : "conic-gradient(#e9edf5 0 100%)";
  const monthlyRequests = getMonthBuckets(leaves);
  const maxMonthlyRequests = Math.max(1, ...monthlyRequests.map(({ count }) => count));
  const leaveTypes = [...new Set(leaves.map((leave) => leave.leaveType))].map((type) => ({
    label: type,
    count: leaves.filter((leave) => leave.leaveType === type).length,
  }));
  const departments = [...new Set(leaves.map((leave) => leave.departmentId))]
    .map((id) => {
      const departmentLeaves = leaves.filter((leave) => leave.departmentId === id);
      return {
        label: departmentLeaves[0]?.department || "Unassigned",
        count: departmentLeaves.length,
      };
    })
    .sort((a, b) => b.count - a.count);
  const maxDepartmentLeaves = Math.max(1, ...departments.map(({ count }) => count));

  const handleExport = () =>
    exportCsv(
      "leave-requests.csv",
      ["Employee", "Employee ID", "Department", "Leave type", "Start date", "End date", "Days", "Reason", "Status"],
      filteredLeaves.map((leave) => [
        leave.employeeName,
        leave.employeeId,
        leave.department,
        leave.leaveType,
        leave.startDate,
        leave.endDate,
        leave.days,
        leave.reason,
        leave.status,
      ])
    );

  if (loading) {
    return <main className="page-content"><LoadingState label="Loading leave requests..." /></main>;
  }

  return (
    <main className="page-content">
      <PageHeader
        eyebrow="People operations"
        title="Leave requests"
        description="Review time off and track request activity."
      />
      {error && <div className="error-state mb-4" role="alert">{error}</div>}
      <section className="stat-grid leave-stat-grid mb-6" aria-label="Leave request totals">
        <StatCard icon={<FaFileAlt />} label="All requests" value={leaves.length} caption="Submitted requests" />
        <StatCard icon={<FaClock />} label="Pending" value={pending} caption="Awaiting decision" tone="amber" />
        <StatCard icon={<FaCheckCircle />} label="Approved" value={approved} caption="Decision complete" tone="green" />
        <StatCard icon={<FaCalendarAlt />} label="Rejected" value={rejected} caption="Decision complete" tone="purple" />
      </section>
      <section className="analytics-grid mb-6" aria-label="Leave analytics">
        <article className="content-card analytics-card">
          <div className="section-heading-row">
            <div>
              <p className="page-eyebrow">Activity</p>
              <h2 className="section-title">Leave requests by month</h2>
            </div>
          </div>
          {leaves.length ? (
            <>
              <p className="chart-description">
                Taller bars indicate more requests. The exact monthly total appears below each label for the past six months.
              </p>
              <div
                className="bar-chart"
                role="img"
                aria-label={`Leave requests submitted in the past six months: ${monthlyRequests.map(({ label, count }) => `${label}: ${count}`).join(", ")}`}
              >
                {monthlyRequests.map(({ label, count }) => (
                  <div className="bar-chart-column" key={label}>
                    <div className="bar-chart-value">
                      <span
                        title={`${count} requests`}
                        style={{
                          height: count
                            ? `${(count / maxMonthlyRequests) * 100}%`
                            : "0",
                        }}
                      />
                    </div>
                    <small>{label}<br />{count}</small>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="empty-inline">No request history to chart.</p>
          )}
        </article>
        <article className="content-card analytics-card">
          <p className="page-eyebrow">Decisions</p>
          <h2 className="section-title">Status distribution</h2>
          {leaves.length ? (
            <div className="distribution-layout">
              <div className="status-donut" style={{ background: statusBackground }} role="img" aria-label={`${pending} pending, ${approved} approved, ${rejected} rejected`} />
              <div className="distribution-legend">
                <div className="distribution-legend-row"><span className="legend-swatch legend-pending" />Pending<strong>{pending}</strong></div>
                <div className="distribution-legend-row"><span className="legend-swatch legend-approved" />Approved<strong>{approved}</strong></div>
                <div className="distribution-legend-row"><span className="legend-swatch legend-rejected" />Rejected<strong>{rejected}</strong></div>
              </div>
            </div>
          ) : (
            <p className="empty-inline">No request history to chart.</p>
          )}
        </article>
        <article className="content-card analytics-card">
          <p className="page-eyebrow">Categories</p>
          <h2 className="section-title">Leave types</h2>
          {leaveTypes.length ? (
            <div className="chart-list">
              {leaveTypes.map(({ label, count }) => (
                <div className="chart-list-row" key={label}>
                  <div className="chart-list-label"><span>{label}</span><strong>{count}</strong></div>
                  <div className="chart-list-track"><span style={{ width: `${(count / leaves.length) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          ) : <p className="empty-inline">No leave types to show.</p>}
        </article>
        <article className="content-card analytics-card">
          <p className="page-eyebrow">Teams</p>
          <h2 className="section-title">Requests by department</h2>
          {departments.length ? (
            <div className="chart-list">
              {departments.slice(0, 5).map(({ label, count }) => (
                <div className="chart-list-row" key={label}>
                  <div className="chart-list-label"><span>{label}</span><strong>{count}</strong></div>
                  <div className="chart-list-track"><span style={{ width: `${(count / maxDepartmentLeaves) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          ) : <p className="empty-inline">No department data to show.</p>}
        </article>
      </section>
      <section className="table-card">
        <div className="table-toolbar leave-toolbar">
          <div>
            <h2 className="section-title mb-1">Request directory</h2>
            <p className="toolbar-caption">{filteredLeaves.length} of {leaves.length} requests</p>
          </div>
          <div className="toolbar-controls">
            <input
              className="search-input"
              type="search"
              aria-label="Search leave requests"
              placeholder="Search requests..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <select aria-label="Filter by department" value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}>
              <option value="">All departments</option>
              {[...new Map(leaves.map((leave) => [leave.departmentId, leave.department])).entries()].map(([id, name]) => (
                <option key={id || "unassigned"} value={id}>{name}</option>
              ))}
            </select>
            <select aria-label="Filter by leave type" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
              <option value="">All leave types</option>
              {[...new Set(leaves.map((leave) => leave.leaveType))].map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
            <label className="date-filter">From<input type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} /></label>
            <label className="date-filter">To<input type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} /></label>
            <button type="button" className="btn btn-secondary export-button" onClick={handleExport} disabled={!filteredLeaves.length}>
              <FaDownload aria-hidden="true" />
              Export CSV
            </button>
          </div>
        </div>
        <div className="filter-pills" role="group" aria-label="Filter by leave status">
          {["All", "Pending", "Approved", "Rejected"].map((status) => (
            <button
              key={status}
              type="button"
              className={`filter-pill${statusFilter === status ? " selected" : ""}`}
              aria-pressed={statusFilter === status}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
        {filteredLeaves.length ? (
          <DataTable
            columns={columns}
            data={filteredLeaves}
            pagination
            paginationPerPage={10}
            paginationRowsPerPageOptions={[10, 25, 50]}
            responsive
            highlightOnHover
            noHeader
          />
        ) : (
          <div className="empty-state">
            {leaves.length
              ? "No leave requests match your filters."
              : "There are no leave requests yet."}
          </div>
        )}
      </section>
    </main>
  );
};

export default LeaveTable;
