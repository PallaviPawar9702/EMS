import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import PageHeader from "../ui/PageHeader";
import { useToast } from "../../context/toastContext";

const Add = () => {
  const [departments, setDepartments] = useState([]);
  const [departmentsLoading, setDepartmentsLoading] = useState(true);
  const [formData, setFormData] = useState({})
  const [errorMessage, setErrorMessage] = useState("")
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()
  const pushToast = useToast()
  useEffect(() => {
    const getDepartments = async () => {
      try {
        const response = await axios.get("http://localhost:3000/api/department", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        setDepartments(response.data.departments || []);
      } catch (requestError) {
        setErrorMessage(
          requestError.response?.data?.error ||
            requestError.message ||
            "Unable to load departments."
        );
      } finally {
        setDepartmentsLoading(false);
      }
    }
    getDepartments();
  }, []);

  const handleChange = (e) => {
    const {name, value, files} = e.target  
    if(name === 'image'){
      if (files?.[0]) {
        setFormData((prevData) => ({...prevData, [name] : files[0]}))
      } else {
        setFormData((prevData) => {
          const nextData = {...prevData};
          delete nextData[name];
          return nextData;
        })
      }
    }else{
      setFormData((prevData) => ({...prevData, [name] : value}))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSaving(true);

    const formDataObj = new FormData()
    Object.keys(formData).forEach((key)=>{
      formDataObj.append(key, formData[key])
    })
    try {
      const response = await axios.post("http://localhost:3000/api/employee/add", formDataObj, {
        headers: {
          "Authorization" : `Bearer ${localStorage.getItem('token')}`
        }
      })
      if(response.data.success){
        pushToast("Employee created.")
        navigate("/admin-dashboard/employees")
      }
    } catch (error) {
      setErrorMessage(
        error.response?.data?.error ||
          (error.request
            ? "Unable to connect to the server. Check that the backend is running."
            : error.message)
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page-content">
      <PageHeader
        eyebrow="People"
        title="New employee"
        description="Create an employee account and add their work details."
      />
      <section className="form-card">
        <form onSubmit={handleSubmit}>
          {errorMessage && (
            <div className="form-notice error" role="alert">
              {errorMessage}
            </div>
          )}
          <div className="form-grid">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              {" "}
              Name
            </label>
            <input
              type="text"
              name="name"
              onChange={handleChange}
              placeholder="Insert Name"
              className="mt-1 w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              {" "}
              Email
            </label>
            <input
              type="email"
              name="email"
              autoComplete="username"
              onChange={handleChange}
              placeholder="Insert Email"
              className="mt-1 w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              {" "}
              Employee ID
            </label>
            <input
              type="text"
              name="employeeId"
              onChange={handleChange}
              placeholder="Employee ID"
              className="mt-1 w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              {" "}
              Date of Birth
            </label>
            <input
              type="date"
              name="dob"
              onChange={handleChange}
              placeholder="DOB"
              className="mt-1 w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              {" "}
              Gender
            </label>
            <select
              name="gender"
              onChange={handleChange}
              className="mt-1 w-full p-2 border border-gray-300 rounded-md"
              required
            >
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              {" "}
              Marital Status
            </label>
            <select
              name="maritalStatus"
              onChange={handleChange}
              placeholder="Marital Status"
              className="mt-1 w-full p-2 border border-gray-300 rounded-md"
              required
            >
              <option value="">Select Status</option>
              <option value="single">Single</option>
              <option value="married">Married</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Designation
            </label>
            <input
              type="text"
              name="designation"
              autoComplete="organization-title"
              onChange={handleChange}
              placeholder="Designation"
              className="mt-1 w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Department
            </label>
            <select
              name="department"
              onChange={handleChange}
              className="mt-1 w-full p-2 border border-gray-300 rounded-md"
              disabled={departmentsLoading}
              required
            >
              <option value="">{departmentsLoading ? "Loading departments..." : "Select Department"}</option>
              {departments.map((dep) => (
                <option key={dep._id} value={dep._id}>{dep.dep_name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Salary
            </label>
            <input
              type="number"
              name="salary"
              onChange={handleChange}
              placeholder="Salary"
              className="mt-1 w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              type="password"
              name="password"
              autoComplete="new-password"
              placeholder="******"
              onChange={handleChange}
              className="mt-1 w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Role
            </label>
            <select
              name="role"
              onChange={handleChange}
              className="mt-1 w-full p-2 border border-gray-300 rounded-md"
              required
            >
              <option value="">Select Role</option>
              <option value="admin">Admin</option>
              <option value="employee">Employee</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Upload Image
            </label>
            <input
              type="file"
              name="image"
              onChange={handleChange}
              placeholder="Upload Image"
              accept="image/*"
              className="mt-1 w-full p-2 border border-gray-300 rounded-md"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="col-span-1 md:col-span-2 flex justify-center bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 px-8 rounded"
          >
            {saving ? "Creating employee..." : "Create employee"}
          </button>
          </div>
        </form>
      </section>
    </main>
  );
};

export default Add;
