const StatusBadge = ({ status }) => {
  const styles = {
    Pending: "status-pending",
    Approved: "status-approved",
    Rejected: "status-rejected",
  };

  return (
    <span className={`status-badge ${styles[status] || "status-neutral"}`}>
      {status || "Unknown"}
    </span>
  );
};

export default StatusBadge;
