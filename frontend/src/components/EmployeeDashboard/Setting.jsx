import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/authContext";
import axios from "axios";
import { FaLock, FaUserCircle } from "react-icons/fa";
import PageHeader from "../ui/PageHeader";
import { useToast } from "../../context/toastContext";

const Setting = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [setting, setSetting] = useState({
    userId: user._id,
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const pushToast = useToast();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setSetting((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    if (setting.newPassword !== setting.confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setSaving(true);
    try {
      const response = await axios.put(
        "http://localhost:3000/api/setting/change-password",
        setting,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      if (response.data.success) {
        pushToast("Password changed. Please sign in again.");
        navigate("/login");
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.error ||
          requestError.message ||
          "Unable to update password."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="page-content">
      <PageHeader
        eyebrow="Account"
        title="Settings"
        description="Manage your account details and password."
      />
      <div className="settings-layout">
        <section className="content-card account-card">
          <div className="settings-section-title">
            <span className="settings-icon"><FaUserCircle /></span>
            <div>
              <h2 className="section-title mb-1">Account information</h2>
              <p className="toolbar-caption">Your profile details</p>
            </div>
          </div>
          <div className="account-details">
            <div className="profile-detail">
              <span>Name</span>
              <strong>{user.name || "—"}</strong>
            </div>
            <div className="profile-detail">
              <span>Email</span>
              <strong>{user.email || "Sign-in email"}</strong>
            </div>
          </div>
        </section>

        <section className="content-card password-card">
          <div className="settings-section-title">
            <span className="settings-icon purple"><FaLock /></span>
            <div>
              <h2 className="section-title mb-1">Change password</h2>
              <p className="toolbar-caption">Choose a strong password you have not used before.</p>
            </div>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <form onSubmit={handleSubmit} className="settings-form">
            <input
              type="email"
              name="username"
              autoComplete="username"
              value={user.email || ""}
              readOnly
              aria-hidden="true"
              tabIndex={-1}
              className="sr-only"
            />
            <div className="form-field">
              <label htmlFor="oldPassword">Current password</label>
              <input
                id="oldPassword"
                type="password"
                name="oldPassword"
                autoComplete="current-password"
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="newPassword">New password</label>
              <input
                id="newPassword"
                type="password"
                name="newPassword"
                autoComplete="new-password"
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="confirmPassword">Confirm new password</label>
              <input
                id="confirmPassword"
                type="password"
                name="confirmPassword"
                autoComplete="new-password"
                onChange={handleChange}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Update password"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
};

export default Setting;
