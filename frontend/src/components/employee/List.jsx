import axios from "axios";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaDownload } from "react-icons/fa";
import DataTable from "react-data-table-component";
import { EmployeeButtons, columns } from "../../utils/EmployeeHelper";
import exportCsv from "../../utils/exportCsv";
import LoadingState from "../ui/LoadingState";
import PageHeader from "../ui/PageHeader";

const EmployeeList = () => {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchEmployees = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token || token === "null" || token === "undefined") {
      setError("Your session has expired. Please sign in again.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [employeeResponse, departmentResponse] = await Promise.all([
        axios.get("http://localhost:3000/api/employee", { headers }),
        axios.get("http://localhost:3000/api/department", { headers }),
      ]);
      const rows = (employeeResponse.data.employees || []).map((employee) => ({
        _id: employee._id,
        employeeId: employee.employeeId,
        name: employee.userId?.name || "Unknown employee",
        email: employee.userId?.email || "—",
        profileImage: employee.userId?.profileImage
          ? `http://localhost:3000/${employee.userId.profileImage}`
          : "",
        departmentId: employee.department?._id || "",
        dep_name: employee.department?.dep_name || "Unassigned",
        designation: employee.designation || "—",
        salary: employee.salary,
        addedAt: employee.createdAt
          ? new Date(employee.createdAt).toLocaleDateString("en-IN")
          : "—",
        action: (
          <EmployeeButtons
            Id={employee._id}
            onEmployeeDelete={fetchEmployees}
          />
        ),
      }));
      setEmployees(rows);
      setDepartments(departmentResponse.data.departments || []);
    } catch (requestError) {
      setError(
        requestError.response?.data?.error ||
          requestError.message ||
          "Unable to load employees."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLowerCase();
    return employees.filter((employee) => {
      const matchesSearch = [
        employee.name,
        employee.email,
        employee.employeeId,
        employee.dep_name,
        employee.designation,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
      return matchesSearch &&
        (!departmentFilter || employee.departmentId === departmentFilter);
    });
  }, [departmentFilter, employees, search]);

  const handleExport = () => {
    exportCsv(
      "employees.csv",
      ["Employee", "Email", "Employee ID", "Department", "Designation", "Added", "Salary"],
      filteredEmployees.map((employee) => [
        employee.name,
        employee.email,
        employee.employeeId,
        employee.dep_name,
        employee.designation,
        employee.addedAt,
        employee.salary,
      ])
    );
  };

  if (loading) {
    return <main className="page-content"><LoadingState label="Loading employees..." /></main>;
  }

  return (
    <main className="page-content">
      <PageHeader
        eyebrow="People"
        title="Employees"
        description="Browse employee records and their work details."
        actions={
          <Link className="btn btn-primary" to="/admin-dashboard/add-employee">
            <span aria-hidden="true">+</span>
            Add employee
          </Link>
        }
      />
      {error && <div className="error-state mb-4" role="alert">{error}</div>}
      <section className="table-card">
        <div className="table-toolbar">
          <div>
            <h2 className="section-title mb-1">Directory</h2>
            <p className="toolbar-caption">{filteredEmployees.length} of {employees.length} records</p>
          </div>
          <div className="toolbar-controls">
            <input
              className="search-input"
              type="search"
              aria-label="Search employees"
              placeholder="Search people..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <select
              aria-label="Filter by department"
              value={departmentFilter}
              onChange={(event) => setDepartmentFilter(event.target.value)}
            >
              <option value="">All departments</option>
              {departments.map((department) => (
                <option key={department._id} value={department._id}>
                  {department.dep_name}
                </option>
              ))}
            </select>
            <button type="button" className="btn btn-secondary export-button" onClick={handleExport} disabled={!filteredEmployees.length}>
              <FaDownload aria-hidden="true" />
              Export CSV
            </button>
          </div>
        </div>
        {filteredEmployees.length ? (
          <DataTable
            columns={columns}
            data={filteredEmployees}
            pagination
            paginationPerPage={10}
            paginationRowsPerPageOptions={[10, 25, 50]}
            responsive
            highlightOnHover
            noHeader
            persistTableHead
          />
        ) : (
          <div className="empty-state">
            {error
              ? "Employee records could not be loaded."
              : employees.length
              ? "No employees match your search."
              : "No employees yet. Add an employee to get started."}
          </div>
        )}
      </section>
    </main>
  );
};

export default EmployeeList;
