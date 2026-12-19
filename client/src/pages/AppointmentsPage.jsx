import { useCallback, useEffect, useState } from "react";
import EmptyState from "../components/EmptyState.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import {
  createAppointment,
  deleteAppointment,
  fetchAppointments,
  updateAppointment,
} from "../services/api.js";
import {
  formatDate,
  formatStatusLabel,
  getTodayInputValue,
  toDateInputValue,
} from "../utils/formatters.js";

const EMPTY_FORM = {
  title: "",
  providerName: "",
  location: "",
  appointmentDate: getTodayInputValue(),
  appointmentTime: "",
  notes: "",
  status: "upcoming",
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [filterStatus, setFilterStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState("");
  const [saving, setSaving] = useState(false);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchAppointments(filterStatus);
      setAppointments(data.appointments || []);
    } catch (err) {
      setError(err.message || "Could not load appointments.");
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId("");
  }

  function handleStartEdit(appointment) {
    setError("");
    setSuccess("");
    setEditingId(appointment._id);
    setForm({
      title: appointment.title || "",
      providerName: appointment.providerName || "",
      location: appointment.location || "",
      appointmentDate: toDateInputValue(appointment.appointmentDate),
      appointmentTime: appointment.appointmentTime || "",
      notes: appointment.notes || "",
      status: appointment.status || "upcoming",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.title.trim()) {
      setError("Please enter an appointment title.");
      return;
    }
    if (!form.appointmentDate) {
      setError("Please select an appointment date.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      providerName: form.providerName.trim(),
      location: form.location.trim(),
      appointmentDate: form.appointmentDate,
      appointmentTime: form.appointmentTime.trim(),
      notes: form.notes.trim(),
      status: form.status,
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateAppointment(editingId, payload);
        setSuccess("Appointment updated.");
      } else {
        await createAppointment(payload);
        setSuccess("Appointment added.");
      }
      resetForm();
      await loadAppointments();
    } catch (err) {
      setError(err.message || "Could not save appointment.");
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(appointment, nextStatus) {
    setError("");
    setSuccess("");
    try {
      await updateAppointment(appointment._id, { status: nextStatus });
      setSuccess(`"${appointment.title}" marked as ${nextStatus}.`);
      await loadAppointments();
    } catch (err) {
      setError(err.message || "Could not update appointment status.");
    }
  }

  async function handleDelete(appointment) {
    const confirmed = window.confirm(
      `Delete appointment "${appointment.title}"?`
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");
    try {
      await deleteAppointment(appointment._id);
      if (editingId === appointment._id) resetForm();
      setSuccess("Appointment deleted.");
      await loadAppointments();
    } catch (err) {
      setError(err.message || "Could not delete appointment.");
    }
  }

  return (
    <div className="page-stack">
      <div>
        <h1 className="page-title">Appointments</h1>
        <p className="muted-text">
          Keep personal reminders for your upcoming and past healthcare
          appointments.
        </p>
      </div>

      <StatusMessage
        type="success"
        message={success}
        onDismiss={() => setSuccess("")}
      />
      <StatusMessage type="error" message={error} onDismiss={() => setError("")} />

      <section className="card" aria-labelledby="appt-form-heading">
        <h2 id="appt-form-heading">
          {editingId ? "Edit Appointment" : "Add Appointment Reminder"}
        </h2>

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="form-grid-two">
            <div className="form-field">
              <label htmlFor="appt-title">Title *</label>
              <input
                id="appt-title"
                type="text"
                maxLength={150}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Example: Routine check-in"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="appt-provider">
                Provider / Clinic Name (optional)
              </label>
              <input
                id="appt-provider"
                type="text"
                maxLength={150}
                value={form.providerName}
                onChange={(e) =>
                  setForm({ ...form, providerName: e.target.value })
                }
              />
            </div>
          </div>

          <div className="form-grid-three">
            <div className="form-field">
              <label htmlFor="appt-date">Date *</label>
              <input
                id="appt-date"
                type="date"
                value={form.appointmentDate}
                onChange={(e) =>
                  setForm({ ...form, appointmentDate: e.target.value })
                }
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="appt-time">Time (optional)</label>
              <input
                id="appt-time"
                type="time"
                value={form.appointmentTime}
                onChange={(e) =>
                  setForm({ ...form, appointmentTime: e.target.value })
                }
              />
            </div>

            <div className="form-field">
              <label htmlFor="appt-status">Status</label>
              <select
                id="appt-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="upcoming">Upcoming</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="appt-location">Location (optional)</label>
            <input
              id="appt-location"
              type="text"
              maxLength={250}
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label htmlFor="appt-notes">Notes (optional)</label>
            <textarea
              id="appt-notes"
              rows={2}
              maxLength={500}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>

          <div className="button-row">
            <button type="submit" className="primary-button" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                  ? "Save Changes"
                  : "Add Appointment"}
            </button>
            {editingId && (
              <button
                type="button"
                className="secondary-button"
                onClick={resetForm}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card" aria-labelledby="appt-list-heading">
        <div className="section-header">
          <h2 id="appt-list-heading">Your Appointments</h2>
          <div className="filter-group">
            <label htmlFor="appt-status-filter" className="filter-label">
              Filter:
            </label>
            <select
              id="appt-status-filter"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="">All</option>
              <option value="upcoming">Upcoming</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p className="muted-text" aria-live="polite">
            Loading appointments...
          </p>
        ) : appointments.length === 0 ? (
          <EmptyState
            title="No appointments found"
            description={
              filterStatus
                ? "Try changing the filter to see other appointments."
                : "Add your first appointment reminder using the form above."
            }
          />
        ) : (
          <ul className="item-list">
            {appointments.map((appointment) => (
              <li key={appointment._id} className="item-card">
                <div className="item-top-row">
                  <h3>{appointment.title}</h3>
                  <span className={`badge badge-${appointment.status}`}>
                    {formatStatusLabel(appointment.status)}
                  </span>
                </div>
                <p className="item-detail">
                  <strong>Date:</strong> {formatDate(appointment.appointmentDate)}
                  {appointment.appointmentTime
                    ? ` at ${appointment.appointmentTime}`
                    : ""}
                </p>
                {appointment.providerName && (
                  <p className="item-detail">
                    <strong>Provider / Clinic:</strong>{" "}
                    {appointment.providerName}
                  </p>
                )}
                {appointment.location && (
                  <p className="item-meta">Location: {appointment.location}</p>
                )}
                {appointment.notes && (
                  <p className="item-detail muted-text">
                    Notes: {appointment.notes}
                  </p>
                )}

                <div className="button-row">
                  <button
                    type="button"
                    className="small-button secondary-button"
                    onClick={() => handleStartEdit(appointment)}
                  >
                    Edit
                  </button>
                  {appointment.status === "upcoming" && (
                    <>
                      <button
                        type="button"
                        className="small-button button-log-taken"
                        onClick={() =>
                          handleStatusChange(appointment, "completed")
                        }
                      >
                        Mark Completed
                      </button>
                      <button
                        type="button"
                        className="small-button secondary-button"
                        onClick={() =>
                          handleStatusChange(appointment, "cancelled")
                        }
                      >
                        Cancel
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    className="small-button danger-button"
                    onClick={() => handleDelete(appointment)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
