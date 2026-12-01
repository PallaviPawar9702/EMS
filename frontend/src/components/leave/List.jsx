import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/authContext";
import LoadingState from "../ui/LoadingState";
import PageHeader from "../ui/PageHeader";
import StatusBadge from "../ui/StatusBadge";

const leaveDays = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const startDay = Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate());
  const endDay = Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate());
  const days = Math.round((endDay - startDay) / 86400000) + 1;
  return Number.isFinite(days) ? Math.max(days, 1) : 1;
};

const LeaveList = () => {
  const [leaves, setLeaves] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { id } = useParams();
  const { user } = useAuth();

  useEffect(() => {
    const fetchLeaves = async () => {
      try {
        const response = await axios.get(
          `http://localhost:3000/api/leave/${id}/${user.role}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
        setLeaves(response.data.leaves || []);
      } catch (requestError) {
        setError(
          requestError.response?.data?.error ||
            requestError.message ||
            "Unable to load leave history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchLeaves();
  }, [id, user.role]);

  const filteredLeaves = useMemo(() => {
    const query = search.trim().toLowerCase();
    return leaves.filter((leave) =>
      [leave.leaveType, leave.reason, leave.status]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [leaves, search]);

  if (loading) {
    return <main className="page-content"><LoadingState label="Loading leave history..." /></main>;
  }

  return (
    <main className="page-content">
      <PageHeader
        eyebrow="People operations"
        title="Leave history"
        description="Review leave dates, reasons, and approval status."
        actions={user.role === "employee" ? (
          <Link className="btn btn-primary" to="/employee-dashboard/add-leave">
            <span aria-hidden="true">+</span>
            Request leave
          </Link>
        ) : null}
      />
      {error && <div className="error-state mb-4" role="alert">{error}</div>}
      <section className="table-card">
        <div className="table-toolbar">
          <div>
            <h2 className="section-title mb-1">Requests</h2>
            <p className="toolbar-caption">{leaves.length} leave requests</p>
          </div>
          <input
            type="search"
            aria-label="Search leave history"
            placeholder="Search leave type or reason..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        {filteredLeaves.length ? (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Leave type</th>
                  <th>Start date</th>
                  <th>End date</th>
                  <th>Days</th>
                  <th>Reason</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeaves.map((leave) => (
                  <tr key={leave._id}>
                    <td>{leave.leaveType}</td>
                    <td>{new Date(leave.startDate).toLocaleDateString("en-IN")}</td>
                    <td>{new Date(leave.endDate).toLocaleDateString("en-IN")}</td>
                    <td>{leaveDays(leave.startDate, leave.endDate)}</td>
                    <td className="table-reason">{leave.reason}</td>
                    <td><StatusBadge status={leave.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            {leaves.length ? "No leave requests match your search." : "No leave requests yet."}
          </div>
        )}
      </section>
    </main>
  );
};

export default LeaveList;
