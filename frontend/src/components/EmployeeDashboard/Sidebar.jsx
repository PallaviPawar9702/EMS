import {
  FaCalendarAlt,
  FaCog,
  FaMoneyBillWave,
  FaTachometerAlt,
  FaUsers,
} from "react-icons/fa";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/authContext";

const Sidebar = ({ mobileOpen, onClose }) => {
  const {user} = useAuth()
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
      <nav className="app-sidebar-nav" aria-label="Employee navigation">
        <p className="nav-section-label">Workspace</p>
        <NavLink
          to="/employee-dashboard"
          onClick={onClose}
          className={({ isActive }) => isActive ? "active" : ""}
          end
        >
          <FaTachometerAlt />
          <span>Dashboard</span>
        </NavLink>
        <NavLink
          to={`/employee-dashboard/profile/${user._id}`}
          onClick={onClose}
          className={({ isActive }) => isActive ? "active" : ""}
        >
          <FaUsers />
          <span>My Profile</span>
        </NavLink>
        <NavLink
          to={`/employee-dashboard/leaves/${user._id}`}
          onClick={onClose}
          className={({ isActive }) => isActive ? "active" : ""}
        >
          <FaCalendarAlt />
          <span>Leaves</span>
        </NavLink>
        <NavLink
          to={`/employee-dashboard/salary/${user._id}`}
          onClick={onClose}
          className={({ isActive }) => isActive ? "active" : ""}
        >
          <FaMoneyBillWave />
          <span>Salary</span>
        </NavLink>
        
        <NavLink
          to="/employee-dashboard/setting"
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

export default Sidebar;
