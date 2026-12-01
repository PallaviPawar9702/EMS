import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaMoneyBillWave, FaReceipt, FaCalculator } from "react-icons/fa";
import { useAuth } from "../../context/authContext";
import LoadingState from "../ui/LoadingState";
import PageHeader from "../ui/PageHeader";
import StatCard from "../ui/StatCard";
import formatCurrency from "../../utils/formatCurrency";

const SalaryHistory = () => {
  const [salaries, setSalaries] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { id } = useParams();
  const { user } = useAuth();

  useEffect(() => {
    const fetchSalaries = async () => {
      try {
        const response = await axios.get(
          `http://localhost:3000/api/salary/${id}/${user.role}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
        setSalaries(Array.isArray(response.data.salary) ? response.data.salary : []);
      } catch (requestError) {
        setError(
          requestError.response?.data?.error ||
            requestError.message ||
            "Unable to load salary history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSalaries();
  }, [id, user.role]);

  const filteredSalaries = useMemo(() => {
    const query = search.trim().toLowerCase();
    return salaries.filter((salary) =>
      (salary.employeeId?.employeeId || "").toLowerCase().includes(query)
    );
  }, [salaries, search]);

  const totalPaid = salaries.reduce((total, salary) => total + Number(salary.netSalary || 0), 0);
  const averagePaid = salaries.length ? totalPaid / salaries.length : 0;

  if (loading) {
    return <main className="page-content"><LoadingState label="Loading salary records..." /></main>;
  }

  return (
    <main className="page-content">
      <PageHeader
        eyebrow="Compensation"
        title="Salary history"
        description="Review recorded salary payments and deductions."
        actions={user.role === "admin" ? (
          <Link className="btn btn-primary" to="/admin-dashboard/salary/add">
            <span aria-hidden="true">+</span>
            Add salary record
          </Link>
        ) : null}
      />
      {error && <div className="error-state mb-4" role="alert">{error}</div>}
      <section className="stat-grid salary-stat-grid mb-6" aria-label="Salary summary">
        <StatCard
          icon={<FaMoneyBillWave />}
          label="Total paid"
          value={formatCurrency(totalPaid)}
          caption="Sum of recorded net payments"
          tone="green"
        />
        <StatCard
          icon={<FaReceipt />}
          label="Salary records"
          value={salaries.length}
          caption="Payments in this history"
          tone="purple"
        />
        <StatCard
          icon={<FaCalculator />}
          label="Average payment"
          value={formatCurrency(averagePaid)}
          caption="Average net payment per record"
          tone="cyan"
        />
      </section>
      <section className="table-card">
        <div className="table-toolbar">
          <div>
            <h2 className="section-title mb-1">Payment records</h2>
            <p className="toolbar-caption">Amounts are displayed in Indian rupees.</p>
          </div>
          <input
            type="search"
            aria-label="Search salary records by employee ID"
            placeholder="Search employee ID..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        {filteredSalaries.length ? (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Basic salary</th>
                  <th>Allowance</th>
                  <th>Deduction</th>
                  <th>Net paid</th>
                  <th>Pay date</th>
                </tr>
              </thead>
              <tbody>
                {filteredSalaries.map((salary) => (
                  <tr key={salary._id}>
                    <td>{salary.employeeId?.employeeId || "—"}</td>
                    <td>{formatCurrency(salary.basicSalary)}</td>
                    <td>{formatCurrency(salary.allowances)}</td>
                    <td>{formatCurrency(salary.deductions)}</td>
                    <td className="salary-net">{formatCurrency(salary.netSalary)}</td>
                    <td>{new Date(salary.payDate).toLocaleDateString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            {salaries.length ? "No salary records match your search." : "No salary records are available yet."}
          </div>
        )}
      </section>
    </main>
  );
};

export default SalaryHistory;
