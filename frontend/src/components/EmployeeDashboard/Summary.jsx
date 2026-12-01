import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { FaCalendarAlt, FaIdBadge, FaMoneyBillWave } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/authContext";
import PageHeader from "../ui/PageHeader";
import StatCard from "../ui/StatCard";
import LoadingState from "../ui/LoadingState";

const Summary = () => {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const headers = {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      };
      const [employeeResponse, leaveResponse, salaryResponse] = await Promise.all([
        axios.get(`http://localhost:3000/api/employee/${user._id}`, { headers }),
        axios.get(`http://localhost:3000/api/leave/${user._id}/employee`, { headers }),
        axios.get(`http://localhost:3000/api/salary/${user._id}/employee`, { headers }),
      ]);
      if (!employeeResponse.data.employee) {
        throw new Error("No employee profile is linked to this account.");
      }
      const leaves = leaveResponse.data.leaves || [];
      setOverview({
        employee: employeeResponse.data.employee,
        pendingLeaves: leaves.filter((leave) => leave.status === "Pending").length,
        salaryRecords: (salaryResponse.data.salary || []).length,
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.error ||
          requestError.message ||
          "Unable to load your workspace."
      );
      setOverview(null);
    } finally {
      setLoading(false);
    }
  }, [user._id]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const shortcuts = [
    {
      title: "My profile",
      description: "View your employee information.",
      icon: <FaIdBadge />,
      to: `/employee-dashboard/profile/${user._id}`,
    },
    {
      title: "Leave history",
      description: "Review your leave requests and status.",
      icon: <FaCalendarAlt />,
      to: `/employee-dashboard/leaves/${user._id}`,
    },
    {
      title: "Salary history",
      description: "View your salary payment records.",
      icon: <FaMoneyBillWave />,
      to: `/employee-dashboard/salary/${user._id}`,
    },
  ];

  return (
    <main className="page-content">
      <PageHeader
        eyebrow="Employee workspace"
        title="My workspace"
        description="Your employee records and requests at a glance."
      />
      {loading ? (
        <LoadingState label="Loading your workspace..." />
      ) : error ? (
        <div className="error-state mb-4" role="alert">
          <div>
            <p className="mb-3">{error}</p>
            <button type="button" className="btn btn-secondary" onClick={fetchOverview}>Try again</button>
          </div>
        </div>
      ) : overview ? (
        <section className="stat-grid employee-stat-grid mb-6" aria-label="Your HR overview">
          <StatCard
            icon={<FaIdBadge />}
            label="Department"
            value={overview.employee?.department?.dep_name || "—"}
            caption={overview.employee?.designation || "Work details"}
          />
          <StatCard
            icon={<FaCalendarAlt />}
            label="Pending leave"
            value={overview.pendingLeaves}
            caption="Awaiting a decision"
            tone="amber"
          />
          <StatCard
            icon={<FaMoneyBillWave />}
            label="Salary records"
            value={overview.salaryRecords}
            caption="Available in your history"
            tone="green"
          />
          <StatCard
            icon={<FaIdBadge />}
            label="Employee ID"
            value={overview.employee?.employeeId || "—"}
            caption="Your employee record"
            tone="purple"
          />
        </section>
      ) : null}
      <section className="shortcut-grid" aria-label="Employee shortcuts">
        {shortcuts.map((shortcut) => (
          <Link className="shortcut-card" to={shortcut.to} key={shortcut.title}>
            <span className="shortcut-icon">{shortcut.icon}</span>
            <span className="shortcut-copy">
              <strong>{shortcut.title}</strong>
              <small>{shortcut.description}</small>
            </span>
            <span className="shortcut-arrow">Open</span>
          </Link>
        ))}
      </section>
    </main>
  );
};

export default Summary;
