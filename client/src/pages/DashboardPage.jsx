import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import {
  checkApiHealth,
  createReminderLog,
  fetchDashboard,
} from "../services/api.js";
import {
  formatDate,
  formatDateTime,
  formatStatusLabel,
  getTodayInputValue,
} from "../utils/formatters.js";

export default function DashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState({
    activeReminders: [],
    upcomingAppointments: [],
    recentLogs: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [loggingId, setLoggingId] = useState("");
  const [healthStatus, setHealthStatus] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [dashData, healthData] = await Promise.all([
        fetchDashboard(),
        checkApiHealth().catch(() => null),
      ]);
      setDashboard({
        activeReminders: dashData.activeReminders || [],
        upcomingAppointments: dashData.upcomingAppointments || [],
        recentLogs: dashData.recentLogs || [],
      });
      setHealthStatus(healthData);
    } catch (err) {
      setError(err.message || "Could not load your dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function handleQuickLog(reminder, status) {
    setFeedback("");
    setError("");
    setLoggingId(`${reminder._id}-${status}`);

    try {
      await createReminderLog({
        reminderId: reminder._id,
        scheduledDate: getTodayInputValue(),
        scheduledTime: reminder.reminderTimes?.[0] || "",
        status,
        note: "Logged from dashboard",
      });
      setFeedback(
        `Recorded "${reminder.medicineName}" as ${status} for today.`
      );
      await loadDashboard();
    } catch (err) {
      setError(err.message || "Could not record reminder status.");
    } finally {
      setLoggingId("");
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Welcome, {user?.name}</h1>
          <p className="muted-text">
            Overview of your active medicine reminders, upcoming appointments,
            and recent logs.
          </p>
        </div>
        {healthStatus && (
          <span className="badge badge-active">
            API: {healthStatus.status} | DB: {healthStatus.database}
          </span>
        )}
      </div>

      <StatusMessage
        type="success"
        message={feedback}
        onDismiss={() => setFeedback("")}
      />
      <StatusMessage type="error" message={error} />

      <div className="stats-grid" aria-label="Dashboard summary">
        <div className="stat-card">
          <span className="stat-value">{dashboard.activeReminders.length}</span>
          <span className="stat-label">Active Reminders</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">
            {dashboard.upcomingAppointments.length}
          </span>
          <span className="stat-label">Upcoming Appointments</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{dashboard.recentLogs.length}</span>
          <span className="stat-label">Recent Logs</span>
        </div>
      </div>

      {loading ? (
        <section className="card" aria-live="polite">
          <p className="muted-text">Loading your dashboard...</p>
        </section>
      ) : (
        <div className="dashboard-grid">
          <section className="card" aria-labelledby="dash-reminders-heading">
            <div className="section-header">
              <h2 id="dash-reminders-heading">Active Medicine Reminders</h2>
              <Link to="/reminders" className="text-link">
                Manage reminders
              </Link>
            </div>

            {dashboard.activeReminders.length === 0 ? (
              <EmptyState
                title="No active reminders"
                description="Add a reminder using the schedule instructions provided by your healthcare professional."
                actionLabel="Add Reminder"
                actionTo="/reminders"
              />
            ) : (
              <ul className="item-list">
                {dashboard.activeReminders.map((reminder) => (
                  <li key={reminder._id} className="item-card">
                    <div className="item-top-row">
                      <h3>{reminder.medicineName}</h3>
                      <span className="badge badge-active">Active</span>
                    </div>
                    <p className="item-detail">{reminder.scheduleText}</p>
                    {reminder.dosageInstructions && (
                      <p className="item-detail muted-text">
                        {reminder.dosageInstructions}
                      </p>
                    )}
                    <p className="item-meta">
                      Times: {(reminder.reminderTimes || []).join(", ")}
                    </p>
                    <div className="button-row">
                      {["taken", "skipped", "missed"].map((status) => (
                        <button
                          key={status}
                          type="button"
                          className={`small-button button-log-${status}`}
                          disabled={loggingId === `${reminder._id}-${status}`}
                          onClick={() => handleQuickLog(reminder, status)}
                        >
                          {loggingId === `${reminder._id}-${status}`
                            ? "Saving..."
                            : `Mark ${formatStatusLabel(status)}`}
                        </button>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card" aria-labelledby="dash-appointments-heading">
            <div className="section-header">
              <h2 id="dash-appointments-heading">Upcoming Appointments</h2>
              <Link to="/appointments" className="text-link">
                Manage appointments
              </Link>
            </div>

            {dashboard.upcomingAppointments.length === 0 ? (
              <EmptyState
                title="No upcoming appointments"
                description="Keep track of upcoming healthcare visits and check-ins here."
                actionLabel="Add Appointment"
                actionTo="/appointments"
              />
            ) : (
              <ul className="item-list">
                {dashboard.upcomingAppointments.map((appointment) => (
                  <li key={appointment._id} className="item-card">
                    <div className="item-top-row">
                      <h3>{appointment.title}</h3>
                      <span className="badge badge-upcoming">Upcoming</span>
                    </div>
                    <p className="item-detail">
                      {formatDate(appointment.appointmentDate)}
                      {appointment.appointmentTime
                        ? ` at ${appointment.appointmentTime}`
                        : ""}
                    </p>
                    {appointment.providerName && (
                      <p className="item-detail muted-text">
                        {appointment.providerName}
                      </p>
                    )}
                    {appointment.location && (
                      <p className="item-meta">{appointment.location}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section
            className="card dashboard-full-width"
            aria-labelledby="dash-logs-heading"
          >
            <div className="section-header">
              <h2 id="dash-logs-heading">Recent Reminder History</h2>
              <Link to="/history" className="text-link">
                View full history
              </Link>
            </div>

            {dashboard.recentLogs.length === 0 ? (
              <EmptyState
                title="No reminder logs yet"
                description="When you mark a reminder as taken, skipped, or missed, it appears here."
              />
            ) : (
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Entry</th>
                      <th>Scheduled Date</th>
                      <th>Time</th>
                      <th>Status</th>
                      <th>Recorded</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.recentLogs.map((log) => (
                      <tr key={log._id}>
                        <td>{log.medicineName}</td>
                        <td>{formatDate(log.scheduledDate)}</td>
                        <td>{log.scheduledTime || "—"}</td>
                        <td>
                          <span className={`badge badge-${log.status}`}>
                            {formatStatusLabel(log.status)}
                          </span>
                        </td>
                        <td>{formatDateTime(log.recordedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
