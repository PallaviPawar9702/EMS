import { useEffect, useRef } from "react";
import { FaBars, FaSignOutAlt } from "react-icons/fa";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/authContext";

const pageSection = (pathname) => {
  if (pathname === "/employee-dashboard") return "Overview";
  if (pathname.includes("/employee-dashboard")) return "My workspace";
  if (pathname.includes("/leaves")) return "Time off";
  if (pathname.includes("/salary")) return "Compensation";
  if (pathname.includes("/department")) return "Organization";
  if (pathname.includes("/employees") || pathname.endsWith("/add-employee")) return "People";
  if (pathname.endsWith("/setting")) return "Account";
  return "Overview";
};

const Navbar = ({ onMenuClick, onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const name = user?.name || "User";
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const roleName = user?.role === "admin" ? "HR Admin" : "Employee";
  const profileMenu = useRef(null);

  useEffect(() => {
    if (profileMenu.current) profileMenu.current.open = false;
  }, [pathname]);

  return (
    <header className="app-topbar">
      <div className="topbar-start">
        <button
          className="icon-button mobile-menu-button"
          type="button"
          aria-label="Open navigation"
          onClick={onMenuClick}
        >
          <FaBars />
        </button>
        <button
          className="icon-button sidebar-collapse-button"
          type="button"
          aria-label="Collapse or expand navigation"
          onClick={onToggleSidebar}
        >
          <FaBars />
        </button>
        <p className="topbar-breadcrumb">
          <span>Workspace</span>
          <span aria-hidden="true">/</span>
          <strong>{pageSection(pathname)}</strong>
        </p>
      </div>
      <div className="topbar-actions">
        <details className="profile-menu" ref={profileMenu}>
          <summary className="topbar-profile">
            <span className="profile-avatar" aria-hidden="true">{initials}</span>
            <span className="topbar-profile-copy">
              <span className="profile-name">{name}</span>
              <span className="profile-role">{roleName}</span>
            </span>
          </summary>
          <div className="profile-menu-panel">
            <div className="profile-menu-heading">
              <strong>Account</strong>
              <span>{roleName}</span>
            </div>
            <Link
              to={user?.role === "admin" ? "/admin-dashboard/setting" : "/employee-dashboard/setting"}
            >
              Account settings
            </Link>
            <button type="button" onClick={logout}>
              <FaSignOutAlt />
              Sign out
            </button>
          </div>
        </details>
      </div>
    </header>
  );
};

export default Navbar;
