import { Link } from "react-router-dom";
import { FaLock } from "react-icons/fa";

const Unauthorized = () => (
  <main className="login-shell">
    <section className="login-card text-center">
      <div className="login-logo mx-auto"><FaLock /></div>
      <p className="page-eyebrow mt-6">Access restricted</p>
      <h1 className="login-title">You don't have access</h1>
      <p className="login-subtitle">Your account does not have permission to view this page.</p>
      <Link className="btn btn-primary w-full" to="/login">Return to sign in</Link>
    </section>
  </main>
);

export default Unauthorized;
