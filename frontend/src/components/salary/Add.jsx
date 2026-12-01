import { useEffect, useMemo, useState } from "react";
import { fetchDepartments, getEmployees } from "../../utils/EmployeeHelper";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import formatCurrency from "../../utils/formatCurrency";
import LoadingState from "../ui/LoadingState";
import PageHeader from "../ui/PageHeader";
import { useToast } from "../../context/toastContext";

const AddSalary = () => {
  const [salary, setSalary] = useState({
    employeeId: "",
    basicSalary: 0,
    allowances: 0,
    deductions: 0,
    payDate: "",
  });
  const [departments, setDepartments] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const pushToast = useToast();

  useEffect(() => {
    const loadDepartments = async () => {
      const results = await fetchDepartments();
      setDepartments(results || []);
    };
    loadDepartments();
  }, []);

  const handleDepartment = async (event) => {
    const departmentId = event.target.value;
    setSalary((current) => ({ ...current, employeeId: "" }));
    if (!departmentId) {
      setEmployees([]);
      return;
    }

    setLoadingEmployees(true);
    try {
      setEmployees((await getEmployees(departmentId)) || []);
    } finally {
      setLoadingEmployees(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setSalary((current) => ({ ...current, [name]: value }));
  };

  const netPay = useMemo(
    () =>
      Number(salary.basicSalary || 0) +
      Number(salary.allowances || 0) -
      Number(salary.deductions || 0),
    [salary.allowances, salary.basicSalary, salary.deductions]
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (netPay < 0) {
      setError("Deductions cannot be greater than basic salary plus allowances.");
      return;
    }

    setSaving(true);
    try {
      const response = await axios.post(
        "http://localhost:3000/api/salary/add",
        salary,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      if (response.data.success) {
        pushToast("Salary record saved.");
        navigate("/admin-dashboard/salary");
      }
    } catch (requestError) {
      setError(requestError.response?.data?.error || requestError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="page-content">
      <PageHeader
        eyebrow="Compensation"
        title="Add salary record"
        description="Record an employee's salary, allowances, deductions, and pay date."
      />
      {departments === null ? (
        <LoadingState label="Loading departments..." />
      ) : (
        <section className="form-card">
          {error && <div className="form-notice error" role="alert">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="department">Department</label>
                <select id="department" name="department" onChange={handleDepartment} required>
                  <option value="">Select department</option>
                  {departments.map((department) => (
                    <option key={department._id} value={department._id}>
                      {department.dep_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="employeeId">Employee</label>
                <select
                  id="employeeId"
                  name="employeeId"
                  value={salary.employeeId}
                  onChange={handleChange}
                  disabled={loadingEmployees || !employees.length}
                  required
                >
                  <option value="">
                    {loadingEmployees ? "Loading employees..." : "Select employee"}
                  </option>
                  {employees.map((employee) => (
                    <option key={employee._id} value={employee._id}>
                      {employee.employeeId}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="basicSalary">Basic salary</label>
                <input
                  id="basicSalary"
                  type="number"
                  min="0"
                  step="0.01"
                  name="basicSalary"
                  value={salary.basicSalary}
                  onChange={handleChange}
                  placeholder="0"
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="allowances">Allowances</label>
                <input
                  id="allowances"
                  type="number"
                  min="0"
                  step="0.01"
                  name="allowances"
                  value={salary.allowances}
                  onChange={handleChange}
                  placeholder="0"
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="deductions">Deductions</label>
                <input
                  id="deductions"
                  type="number"
                  min="0"
                  step="0.01"
                  name="deductions"
                  value={salary.deductions}
                  onChange={handleChange}
                  placeholder="0"
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="payDate">Pay date</label>
                <input
                  id="payDate"
                  type="date"
                  name="payDate"
                  value={salary.payDate}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="salary-preview form-field full">
                <div>
                  <span>Estimated net pay</span>
                  <small>Basic salary + allowances - deductions</small>
                </div>
                <strong>{formatCurrency(netPay)}</strong>
              </div>
              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate("/admin-dashboard/employees")}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving..." : "Save salary record"}
                </button>
              </div>
            </div>
          </form>
        </section>
      )}
    </main>
  );
};

export default AddSalary;
