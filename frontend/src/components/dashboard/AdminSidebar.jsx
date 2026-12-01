import {
  FaBuilding,
  FaCalendarAlt,
  FaCog,
  FaMoneyBillWave,
  FaChartPie,
  FaUsers,
} from "react-icons/fa";
import { NavLink } from "react-router-dom";

const AdminSidebar = ({ mobileOpen, onClose }) => {
  return (
    <aside className={`app-sidebar${mobileOpen ? " mobile-open" : ""}`}>
      <div className="app-sidebar-brand">
        <div className="brand-mark" aria-hidden="true">
          H
        </div>
        <div className="brand-copy">
          <h3 className="brand-name">HR workspace</h3>
          <p className="brand-caption">People operations</p>
        </div>
      </div>
      <nav className="app-sidebar-nav" aria-label="Admin navigation">
        <p className="nav-section-label">Workspace</p>
        <NavLink
          to="/admin-dashboard"
          onClick={onClose}
          className={({ isActive }) => isActive ? "active" : ""}
          end
        >
          <FaChartPie />
          <span>Dashboard</span>
        </NavLink>
        <NavLink
          to="/admin-dashboard/employees"
          onClick={onClose}
          className={({ isActive }) => isActive ? "active" : ""}
        >
          <FaUsers />
          <span>Employees</span>
        </NavLink>
        <NavLink
          to="/admin-dashboard/departments"
          onClick={onClose}
          className={({ isActive }) => isActive ? "active" : ""}
        >
          <FaBuilding />
          <span>Departments</span>
        </NavLink>
        <NavLink
          to="/admin-dashboard/leaves"
          onClick={onClose}
          className={({ isActive }) => isActive ? "active" : ""}
        >
          <FaCalendarAlt />
          <span>Leave</span>
        </NavLink>
        <NavLink
          to="/admin-dashboard/salary"
          onClick={onClose}
          className={({ isActive }) => isActive ? "active" : ""}
        >
          <FaMoneyBillWave />
          <span>Compensation</span>
        </NavLink>
        <NavLink
          to="/admin-dashboard/setting"
          onClick={onClose}
          className={({ isActive }) => isActive ? "active" : ""}
        >
          <FaCog />
          <span>Settings</span>
        </NavLink>
      </nav>
    </aside>
  );
};

export default AdminSidebar;
