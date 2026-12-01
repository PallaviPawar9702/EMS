import axios from 'axios';
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import LoadingState from "../ui/LoadingState";
import PageHeader from "../ui/PageHeader";
import { useToast } from "../../context/toastContext";

const EditDepartment = () => {
  const {id} = useParams()
  const [department, setDepartment] = useState({ dep_name: "", description: "" })
  const [depLoading, setDepLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const navigate = useNavigate()
  const pushToast = useToast()

  useEffect(()=>{
    
    const fetchDepartments = async () => {
      setDepLoading(true)
      setError("")
      try {
        const response = await axios.get(`http://localhost:3000/api/department/${id}`,{
          headers: {
            "Authorization" : `Bearer ${localStorage.getItem('token')}`
          }
        });
        
        if(response.data.success){
          setDepartment(response.data.department)
        }
      } catch (error) {
        setError(error.response?.data?.error || error.message || "Unable to load department.")
      }finally{
        setDepLoading(false)
      }
    }
    fetchDepartments();
  },[id])


  const handleChange = (e) =>{
    const {name, value} = e.target;
    setDepartment({...department, [name] : value})
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("")
    setSaving(true)
    try {
      const response = await axios.put(`http://localhost:3000/api/department/${id}`, department, {
        headers: {
          "Authorization" : `Bearer ${localStorage.getItem('token')}`
        }
      })
      if(response.data.success){
        pushToast("Department updated.")
        navigate("/admin-dashboard/departments")
      }
    } catch (error) {
      setError(error.response?.data?.error || error.message || "Unable to save department.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="page-content">
      <PageHeader
        eyebrow="Organization"
        title="Edit department"
        description="Update the department name and description."
      />
      {error && <div className="error-state mb-4" role="alert">{error}</div>}
      {depLoading ? (
        <LoadingState label="Loading department..." />
      ) : (
        <section className="form-card narrow">
          <form onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="dep_name">Department name</label>
              <input
                id="dep_name"
                type="text"
                name="dep_name"
                onChange={handleChange}
                value={department.dep_name || ""}
                placeholder="Department name"
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                onChange={handleChange}
                value={department.description || ""}
                placeholder="Department description"
                rows="4"
              />
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => navigate("/admin-dashboard/departments")}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </section>
      )}
    </main>
  )
}

export default EditDepartment
