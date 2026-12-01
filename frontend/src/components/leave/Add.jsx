import { useState } from "react";
import { useAuth } from "../../context/authContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import PageHeader from "../ui/PageHeader";
import { useToast } from "../../context/toastContext";

const Add = () => {
  const { user } = useAuth();
  const [leave, setLeave] = useState({
    userId: user._id,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate()
  const pushToast = useToast()
  const handleChange = (e) => {
    const { name, value } = e.target;
    setLeave((prevState) => ({ ...prevState, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (new Date(leave.endDate) < new Date(leave.startDate)) {
      setError("The end date must be on or after the start date.");
      return;
    }

    setSaving(true);
    try {
      const response = await axios.post(
        `http://localhost:3000/api/leave/add`,leave,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        pushToast("Leave request submitted.")
        navigate(`/employee-dashboard/leaves/${user._id}`)
      }
    } catch (error) {
      setError(error.response?.data?.error || error.message || "Unable to submit leave request.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="page-content">
      <PageHeader
        eyebrow="People operations"
        title="Request time off"
        description="Submit your leave dates and reason for review."
      />
      <section className="form-card narrow">
        {error && <div className="form-notice error" role="alert">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field full">
              <label htmlFor="leaveType">Leave type</label>
              <select id="leaveType" name="leaveType" onChange={handleChange} required>
                <option value="">Select a leave type</option>
                <option value="Sick Leave">Sick leave</option>
                <option value="Casual Leave">Casual leave</option>
                <option value="Annual Leave">Annual leave</option>
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="startDate">Start date</label>
              <input id="startDate" type="date" name="startDate" onChange={handleChange} required />
            </div>
            <div className="form-field">
              <label htmlFor="endDate">End date</label>
              <input
                id="endDate"
                type="date"
                name="endDate"
                min={leave.startDate}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-field full">
              <label htmlFor="reason">Reason</label>
              <textarea
                id="reason"
                name="reason"
                placeholder="Add a short explanation for your request"
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => navigate(`/employee-dashboard/leaves/${user._id}`)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Submitting..." : "Submit request"}
              </button>
            </div>
          </div>
        </form>
      </section>
    </main>
  );
};

export default Add;
