import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const { user, login, authMessage, clearAuthMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const redirectTo =
    location.state && typeof location.state.from === "string"
      ? location.state.from
      : "/dashboard";

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    clearAuthMessage();

    if (!email.trim() || !password) {
      setError("Please enter both your email address and password.");
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || "Could not sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card auth-card" aria-labelledby="login-heading">
      <h1 id="login-heading" className="page-title">
        Log In
      </h1>
      <p className="muted-text">
        Sign in to manage your personal medicine reminders, history, and
        appointments.
      </p>

      <StatusMessage
        type="info"
        message={authMessage}
        onDismiss={clearAuthMessage}
      />
      <StatusMessage type="error" message={error} />

      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="login-email">Email Address</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className="primary-button"
          disabled={submitting}
        >
          {submitting ? "Signing in..." : "Log In"}
        </button>
      </form>

      <p className="auth-switch">
        New to MediCare? <Link to="/register">Create an account</Link>
      </p>
    </section>
  );
}
