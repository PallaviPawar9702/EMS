import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaDownload } from "react-icons/fa";
import DataTable from "react-data-table-component";
import { columns, DepartmentButtons } from "../../utils/DepartmentHelper";
import exportCsv from "../../utils/exportCsv";
import LoadingState from "../ui/LoadingState";
import PageHeader from "../ui/PageHeader";

const DepartmentList = () => {
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDepartments = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Your session is missing. Please sign in again.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [departmentResponse, employeeResponse] = await Promise.all([
        axios.get("http://localhost:3000/api/department", { headers }),
        axios.get("http://localhost:3000/api/employee", { headers }),
      ]);
      const employees = employeeResponse.data.employees || [];
      const rows = (departmentResponse.data.departments || []).map((department) => ({
        dep_id: department._id,
        dep_name: department.dep_name,
        description: department.description || "—",
        employeeCount: employees.filter(
          (employee) => employee.department?._id === department._id
        ).length,
        action: (
          <DepartmentButtons
            Id={department._id}
            onDepartmentDelete={fetchDepartments}
          />
        ),
      }));

      setDepartments(rows);
    } catch (requestError) {
      setError(
        requestError.response?.data?.error ||
          requestError.message ||
          "Unable to load departments."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  const query = search.trim().toLowerCase();
  const filteredDepartments = departments.filter((department) =>
    [department.dep_name, department.description, department.dep_id]
      .join(" ")
      .toLowerCase()
      .includes(query)
  );
  const handleExport = () =>
    exportCsv(
      "departments.csv",
      ["Department", "Description", "Employees"],
      filteredDepartments.map((department) => [
        department.dep_name,
        department.description,
        department.employeeCount,
      ])
    );

  if (loading) {
    return <main className="page-content"><LoadingState label="Loading departments..." /></main>;
  }

  return (
    <main className="page-content">
      <PageHeader
        eyebrow="Organization"
        title="Departments"
        description="Group employees and review team size."
        actions={
          <Link className="btn btn-primary" to="/admin-dashboard/add-department">
            <span aria-hidden="true">+</span>
            Add department
          </Link>
        }
      />
      {error && <div className="error-state mb-4" role="alert">{error}</div>}
      <section className="table-card">
        <div className="table-toolbar">
          <div>
            <h2 className="section-title mb-1">Team directory</h2>
            <p className="toolbar-caption">{filteredDepartments.length} of {departments.length} teams</p>
          </div>
          <div className="toolbar-controls">
            <input
              className="search-input"
              type="search"
              aria-label="Search departments"
              placeholder="Search teams..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <button type="button" className="btn btn-secondary export-button" onClick={handleExport} disabled={!filteredDepartments.length}>
              <FaDownload aria-hidden="true" />
              Export CSV
            </button>
          </div>
        </div>
        {filteredDepartments.length ? (
          <DataTable
            columns={columns}
            data={filteredDepartments}
            pagination
            paginationPerPage={10}
            paginationRowsPerPageOptions={[10, 25, 50]}
            responsive
            highlightOnHover
            noHeader
          />
        ) : (
          <div className="empty-state">
            {error
              ? "Department records could not be loaded."
              : departments.length
              ? "No departments match your search."
              : "No departments yet. Add one to organize your workforce."}
          </div>
        )}
      </section>
    </main>
  );
};

export default DepartmentList;
