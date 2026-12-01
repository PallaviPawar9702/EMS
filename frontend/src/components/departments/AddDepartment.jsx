import axios from 'axios';
import { useState } from 'react'
import { useNavigate } from 'react-router-dom';
import PageHeader from "../ui/PageHeader";
import { useToast } from "../../context/toastContext";

const AddDepartment = () => {
  const [department, setDepartment] = useState({
    dep_name:'',
    description:''
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const navigate = useNavigate()
  const pushToast = useToast()

  const handleChange = (e) =>{
    const {name, value} = e.target;
    setDepartment({...department, [name] : value})
  }

  const handleSubmit = async(e) =>{
    e.preventDefault()
    setError("")
    setSaving(true)
    try {
      const response = await axios.post("http://localhost:3000/api/department/add", department, {
        headers: {
          "Authorization" : `Bearer ${localStorage.getItem('token')}`
        }
      })
      if(response.data.success){
        pushToast("Department created.")
        navigate("/admin-dashboard/departments")
      }
    } catch (error) {
      setError(error.response?.data?.error || error.message || "Unable to create department.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="page-content">
      <PageHeader
        eyebrow="Organization"
        title="Add department"
        description="Create a department to group employees and teams."
      />
      <section className="form-card narrow">
        {error && <div className="form-notice error" role="alert">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="dep_name">Department name</label>
            <input
              id="dep_name"
              type="text"
              name="dep_name"
              autoComplete="organization"
              value={department.dep_name}
              onChange={handleChange}
              placeholder="e.g. Human Resources"
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={department.description}
              onChange={handleChange}
              placeholder="What does this department do?"
              rows="4"
            />
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate("/admin-dashboard/departments")}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Creating..." : "Create department"}
            </button>
          </div>
        </form>
      </section>
    </main>
  )
}

export default AddDepartment
