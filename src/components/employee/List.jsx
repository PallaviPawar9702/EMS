import axios from "axios";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { EmployeeButtons, columns } from "../../utils/EmployeeHelper";
import DataTable from "react-data-table-component";

const List = () => {
  const [employees, setEmployees] = useState([]);
  const [empLoading, setEmpLoading] = useState(false);
  const [filteredEmployee, setFilteredEmployee] = useState([]);

  useEffect(() => {
    const fetchEmployees = async () => {
      setEmpLoading(true);
      
      // ADD THIS TOKEN CHECK HERE
      const token = localStorage.getItem("token");
      console.log("Token from localStorage:", token);
      
      if (!token || token === "null" || token === "undefined") {
        console.error("No valid token found! Redirecting to login...");
        alert("Please login first");
        window.location.href = "/login";
        return;
      }
      // END OF TOKEN CHECK

      try {
        const response = await axios.get("http://localhost:3000/api/employee", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        
        console.log("API Response:", response.data); // Debug log
        
        if (response.data.success) {
          let sno = 1;
          
          // FIX: Remove 'await' from map() - it's not async
          const data = response.data.employees.map((emp) => ({
            _id: emp._id,
            sno: sno++,
            // FIX: Check if emp.department exists
            dep_name: emp.department ? emp.department.name || emp.department.dep_name : "N/A",
            name: emp.userId ? emp.userId.name : "Unknown",
            dob: emp.dob ? new Date(emp.dob).toLocaleDateString() : "N/A",
            profileImage: emp.userId && emp.userId.profileImage ? (
              <img width={40} className='rounded-full' src={`http://localhost:3000/${emp.userId.profileImage}`} alt="Profile"/>
            ) : <div>No Image</div>,
            action: (<EmployeeButtons Id={emp._id} />),
          }));
          
          console.log("Processed data:", data); // Debug log
          setEmployees(data);
          setFilteredEmployee(data);
        } else {
          console.error("API returned success: false", response.data.error);
          alert("Error: " + response.data.error);
        }
      } catch (error) {
        console.error("Fetch error:", error);
        if (error.response && error.response.data) {
          console.error("Error response:", error.response.data);
          alert(error.response.data.error || "Server error");
        } else if (error.request) {
          alert("No response from server");
        } else {
          alert("Request error: " + error.message);
        }
      } finally {
        setEmpLoading(false);
      }
    };
    
    fetchEmployees();
  }, []);

  const handleFilter = (e) => {
    const records = employees.filter((emp) => (
      emp.name.toLowerCase().includes(e.target.value.toLowerCase())
    ))
    setFilteredEmployee(records)
  }

  return (
    <div className="p-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold">Manage Employee</h3>
      </div>
      <div className="flex justify-between items-center">
        <input
          type="text"
          placeholder="Search By Emp Name"
          className="px-4 py-0.5 border"
          onChange={handleFilter}
        />
        <Link
          to="/admin-dashboard/add-employee"
          className="px-4 py-1 bg-teal-600 rounded text-white"
        >
          Add New Employee
        </Link>
      </div>
      <div className="mt-6">
        {empLoading ? (
          <div className="text-center">Loading employees...</div>
        ) : filteredEmployee.length === 0 ? (
          <div className="text-center text-gray-500">
            No employees found. {employees.length > 0 ? "Try a different search." : ""}
          </div>
        ) : (
          <DataTable columns={columns} data={filteredEmployee} pagination />
        )}
      </div>
    </div>
  );
};

export default List;