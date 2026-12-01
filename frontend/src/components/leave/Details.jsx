import axios from "axios";
import { useEffect, useState } from "react";
import { FaCheck, FaTimes } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import LoadingState from "../ui/LoadingState";
import PageHeader from "../ui/PageHeader";
import StatusBadge from "../ui/StatusBadge";
import ConfirmDialog from "../ui/ConfirmDialog";
import { useToast } from "../../context/toastContext";

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "—";

const getLeaveDays = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const startDay = Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate());
  const endDay = Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate());
  return Math.max(1, Math.round((endDay - startDay) / 86400000) + 1);
};

const Detail = () => {
  const { id } = useParams();
  const [leave, setLeave] = useState(null);
  const [error, setError] = useState("");
  const [confirmStatus, setConfirmStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const pushToast = useToast();

  useEffect(() => {
    const fetchLeave = async () => {
      try {
        const response = await axios.get(
          `http://localhost:3000/api/leave/detail/${id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
        if (response.data.success) {
          setLeave(response.data.leave);
        }
      } catch (requestError) {
        setError(
          requestError.response?.data?.error ||
            requestError.message ||
            "Unable to load leave request."
        );
      }
    };
    fetchLeave();
  }, [id]);

  const changeStatus = async () => {
    if (!confirmStatus) return;
    setSaving(true);
    setError("");
    try {
      const response = await axios.put(
        `http://localhost:3000/api/leave/${id}`,
        { status: confirmStatus },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      if (response.data.success) {
        pushToast(`Request ${confirmStatus.toLowerCase()}.`);
        navigate("/admin-dashboard/leaves");
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.error ||
          requestError.message ||
          "Unable to update leave status."
      );
    } finally {
      setSaving(false);
      setConfirmStatus("");
    }
  };

  const employee = leave?.employeeId;
  const user = employee?.userId;

  return (
    <main className="page-content">
      <PageHeader
        eyebrow="People operations"
        title="Request details"
        description="Review the request and record a decision."
      />
      {error && <div className="error-state mb-4" role="alert">{error}</div>}
      {leave ? (
        <section className="content-card leave-detail-card">
          <div className="leave-detail-header">
            <div className="table-person">
              <span className="table-person-avatar">
                {user?.profileImage ? (
                  <img src={`http://localhost:3000/${user.profileImage}`} alt="" />
                ) : (
                  (user?.name || "E").slice(0, 1).toUpperCase()
                )}
              </span>
              <span className="table-person-copy">
                <strong>{user?.name || "Employee"}</strong>
                <small>{employee?.employeeId || "Employee ID unavailable"}</small>
              </span>
            </div>
            <StatusBadge status={leave.status} />
          </div>
          <div className="leave-detail-grid">
            <div className="profile-detail"><span>Leave type</span><strong>{leave.leaveType}</strong></div>
            <div className="profile-detail"><span>Department</span><strong>{employee?.department?.dep_name || "Unassigned"}</strong></div>
            <div className="profile-detail"><span>Start date</span><strong>{formatDate(leave.startDate)}</strong></div>
            <div className="profile-detail"><span>End date</span><strong>{formatDate(leave.endDate)}</strong></div>
            <div className="profile-detail"><span>Requested days</span><strong>{getLeaveDays(leave.startDate, leave.endDate)}</strong></div>
            <div className="profile-detail"><span>Submitted</span><strong>{formatDate(leave.appliedAt)}</strong></div>
            <div className="profile-detail leave-reason"><span>Reason</span><strong>{leave.reason}</strong></div>
          </div>
          {leave.status !== "Pending" && (
            <p className="leave-date-summary">
              This request was {leave.status.toLowerCase()}. Decision history and administrator remarks are not recorded.
            </p>
          )}
          {leave.status === "Pending" && (
            <div className="leave-decision-actions">
              <button
                type="button"
                className="btn btn-success"
                onClick={() => setConfirmStatus("Approved")}
              >
                <FaCheck /> Approve request
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => setConfirmStatus("Rejected")}
              >
                <FaTimes /> Reject request
              </button>
            </div>
          )}
        </section>
      ) : (
        !error && <LoadingState label="Loading leave request..." />
      )}
      {confirmStatus && (
        <ConfirmDialog
          title={`${confirmStatus} this request?`}
          message={`This will mark the request as ${confirmStatus.toLowerCase()}. The employee will see the updated status in their leave history.`}
          confirmLabel={`${confirmStatus} request`}
          tone={confirmStatus === "Rejected" ? "danger" : "success"}
          busy={saving}
          onCancel={() => setConfirmStatus("")}
          onConfirm={changeStatus}
        />
      )}
    </main>
  );
};

export default Detail;
