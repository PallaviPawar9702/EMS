import axios from "axios";
import { useState } from "react";
import { FaArrowRight, FaEye, FaEyeSlash } from "react-icons/fa";
import { useAuth } from "../context/authContext";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const {login} = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      const response = await axios.post("http://localhost:3000/api/auth/login",{email, password});
      if(response.data.success){
        login(response.data.user)
        localStorage.setItem("token", response.data.token)
        if(response.data.user.role === "admin"){
          navigate("/admin-dashboard")
        }else{
          navigate("/employee-dashboard")
        }
      }
    } catch (error) {
      if(error.response && !error.response.data.success){
        setError(error.response.data.error)
      }else{
        setError("Server Error")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="login-shell login-split">
      <section className="login-promo" aria-labelledby="login-promo-title">
          <div className="login-promo-brand">
            <span className="login-logo" aria-hidden="true">H</span>
            <span>HR workspace</span>
          </div>
          <div className="login-promo-content">
            <p className="login-promo-eyebrow">People operations, together</p>
            <h1 id="login-promo-title">Simplify the way you manage people.</h1>
            <p>
              One workspace for employee records, departments, time off, and salary
              administration.
            </p>
            <div className="login-product-visual" aria-hidden="true">
              <div className="visual-panel visual-panel-main">
                <span className="visual-panel-label">Your people workspace</span>
                <div className="visual-people">
                  <span>H</span><span>R</span><span>+</span>
                </div>
                <div className="visual-lines"><i /><i /><i /></div>
              </div>
              <div className="visual-panel visual-panel-side">
                <span className="visual-dot" />
                <span>Teams</span>
                <span className="visual-dot indigo" />
                <span>Time off</span>
              </div>
            </div>
          </div>
          <p className="login-promo-footer">A clearer view of work, built around people.</p>
      </section>

      <section className="login-panel" aria-labelledby="login-title">
          <div className="login-card">
            <div className="login-form-brand">
              <span className="login-logo small" aria-hidden="true">H</span>
              <span>HR workspace</span>
          </div>
            <p className="page-eyebrow">Secure sign in</p>
            <h2 id="login-title" className="login-title">Welcome back</h2>
            <p className="login-subtitle">Sign in to continue to your workspace.</p>
            {error && <p className="error-state login-error" role="alert">{error}</p>}
            <form onSubmit={handleSubmit} className="login-form">
              <div className="login-field">
                <label htmlFor="email">Work email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  placeholder="you@company.com"
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="login-field">
                <label htmlFor="password">Password</label>
                <div className="password-input-wrap">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    {showPassword ? <FaEyeSlash aria-hidden="true" /> : <FaEye aria-hidden="true" />}
                  </button>
                </div>
              </div>
              <button className="btn btn-primary w-full login-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Signing in..." : "Sign in"}
                {!isSubmitting && <FaArrowRight aria-hidden="true" />}
              </button>
            </form>
            <p className="login-privacy-note">Secure access to your employee workspace.</p>
          </div>
      </section>
    </main>
  )
}

export default Login