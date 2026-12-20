import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <header className="app-header">
      <div className="container nav-inner">
        <div className="brand-group">
          <Link to={user ? "/dashboard" : "/login"} className="brand-link">
            MediCare
          </Link>
          <span className="brand-tagline">
          Smart Medicine &amp; Healthcare Reminder System | Auto Deployment Enabled
          </span>
        </div>

        <nav className="main-nav" aria-label="Primary navigation">
          {user ? (
            <>
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/reminders"
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                Reminders
              </NavLink>
              <NavLink
                to="/history"
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                History
              </NavLink>
              <NavLink
                to="/appointments"
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                Appointments
              </NavLink>
              <span className="nav-user" aria-label="Signed in user">
                {user.name}
              </span>
              <button
                type="button"
                className="nav-logout-button"
                onClick={handleLogout}
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                Log In
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                Register
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
