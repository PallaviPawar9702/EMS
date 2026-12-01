import axios from "axios";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import LoadingState from "../ui/LoadingState";
import PageHeader from "../ui/PageHeader";
import formatCurrency from "../../utils/formatCurrency";

const View = () => {
  const { id } = useParams();
  const [employee, setEmployee] = useState(null);

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const response = await axios.get(
          `http://localhost:3000/api/employee/${id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (response.data.success) {
          setEmployee(response.data.employee);
        }
      } catch (error) {
        if (error.response && !error.response.data.success) {
          alert(error.response.data.error);
        }
      }
    };
    fetchEmployee();
  }, [id]);
  return (
    <main className="page-content">
      <PageHeader
        eyebrow="People"
        title="Employee profile"
        description="Review the employee's contact and employment information."
      />
      {employee ? (
        <section className="profile-card">
          <div className="profile-card-heading">
            {employee.userId?.profileImage ? (
              <img
                src={`http://localhost:3000/${employee.userId.profileImage}`}
                className="profile-photo"
                alt={`${employee.userId.name} profile`}
              />
            ) : (
              <span className="profile-photo profile-photo-initial">
                {(employee.userId?.name || "E").slice(0, 1).toUpperCase()}
              </span>
            )}
            <div>
              <h2 className="profile-card-name">{employee.userId?.name || "Employee"}</h2>
              <p className="profile-card-caption">{employee.designation || "Team member"}</p>
            </div>
          </div>
          <div className="profile-details-grid">
            <div className="profile-detail"><span>Employee ID</span><strong>{employee.employeeId}</strong></div>
            <div className="profile-detail"><span>Email</span><strong>{employee.userId?.email || "—"}</strong></div>
            <div className="profile-detail"><span>Department</span><strong>{employee.department?.dep_name || "Unassigned"}</strong></div>
            <div className="profile-detail"><span>Salary</span><strong>{formatCurrency(employee.salary)}</strong></div>
            <div className="profile-detail"><span>Date of birth</span><strong>{employee.dob ? new Date(employee.dob).toLocaleDateString("en-IN") : "—"}</strong></div>
            <div className="profile-detail"><span>Gender</span><strong>{employee.gender || "—"}</strong></div>
            <div className="profile-detail"><span>Marital status</span><strong>{employee.maritalStatus || "—"}</strong></div>
            <div className="profile-detail"><span>Record added</span><strong>{employee.createdAt ? new Date(employee.createdAt).toLocaleDateString("en-IN") : "—"}</strong></div>
          </div>
        </section>
      ) : (
        <LoadingState label="Loading employee profile..." />
      )}
    </main>
  );
};

export default View;
