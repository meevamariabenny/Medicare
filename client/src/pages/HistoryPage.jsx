import { useCallback, useEffect, useState } from "react";
import EmptyState from "../components/EmptyState.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import {
  deleteReminderLog,
  fetchReminderLogs,
  fetchReminders,
  updateReminderLog,
} from "../services/api.js";
import {
  formatDate,
  formatDateTime,
  formatStatusLabel,
  toDateInputValue,
} from "../utils/formatters.js";

export default function HistoryPage() {
  const [logs, setLogs] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [reminderFilter, setReminderFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingId, setEditingId] = useState("");
  const [editForm, setEditForm] = useState({
    scheduledDate: "",
    scheduledTime: "",
    status: "taken",
    note: "",
  });
  const [saving, setSaving] = useState(false);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [logsData, remindersData] = await Promise.all([
        fetchReminderLogs({
          status: statusFilter,
          reminderId: reminderFilter,
        }),
        fetchReminders(),
      ]);
      setLogs(logsData.logs || []);
      setReminders(remindersData.reminders || []);
    } catch (err) {
      setError(err.message || "Could not load reminder history.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, reminderFilter]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  function startEdit(log) {
    setEditingId(log._id);
    setEditForm({
      scheduledDate: toDateInputValue(log.scheduledDate),
      scheduledTime: log.scheduledTime || "",
      status: log.status,
      note: log.note || "",
    });
  }

  async function handleSaveEdit(event, logId) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await updateReminderLog(logId, {
        scheduledDate: editForm.scheduledDate,
        scheduledTime: editForm.scheduledTime,
        status: editForm.status,
        note: editForm.note.trim(),
      });
      setEditingId("");
      setSuccess("Reminder log updated.");
      await loadHistory();
    } catch (err) {
      setError(err.message || "Could not update log entry.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(log) {
    const confirmed = window.confirm(
      `Delete this ${log.status} log for "${log.medicineName}"?`
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");
    try {
      await deleteReminderLog(log._id);
      if (editingId === log._id) setEditingId("");
      setSuccess("Reminder log deleted.");
      await loadHistory();
    } catch (err) {
      setError(err.message || "Could not delete log entry.");
    }
  }

  return (
    <div className="page-stack">
      <div>
        <h1 className="page-title">Reminder History</h1>
        <p className="muted-text">
          Personal record of reminders marked as taken, skipped, or missed.
        </p>
      </div>

      <StatusMessage
        type="success"
        message={success}
        onDismiss={() => setSuccess("")}
      />
      <StatusMessage type="error" message={error} onDismiss={() => setError("")} />

      <section className="card" aria-labelledby="history-list-heading">
        <div className="section-header wrap-header">
          <h2 id="history-list-heading">Recorded Entries</h2>
          <div className="filter-row">
            <div className="filter-group">
              <label htmlFor="history-status-filter" className="filter-label">
                Status:
              </label>
              <select
                id="history-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All</option>
                <option value="taken">Taken</option>
                <option value="skipped">Skipped</option>
                <option value="missed">Missed</option>
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="history-reminder-filter" className="filter-label">
                Reminder:
              </label>
              <select
                id="history-reminder-filter"
                value={reminderFilter}
                onChange={(e) => setReminderFilter(e.target.value)}
              >
                <option value="">All Reminders</option>
                {reminders.map((rem) => (
                  <option key={rem._id} value={rem._id}>
                    {rem.medicineName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <p className="muted-text" aria-live="polite">
            Loading history...
          </p>
        ) : logs.length === 0 ? (
          <EmptyState
            title="No reminder history found"
            description="Record a reminder status from the Dashboard or Reminders page to start building your history."
            actionLabel="Go to Reminders"
            actionTo="/reminders"
          />
        ) : (
          <ul className="item-list">
            {logs.map((log) => (
              <li key={log._id} className="item-card">
                <div className="item-top-row">
                  <h3>{log.medicineName}</h3>
                  <span className={`badge badge-${log.status}`}>
                    {formatStatusLabel(log.status)}
                  </span>
                </div>
                <p className="item-detail">
                  Scheduled: {formatDate(log.scheduledDate)}
                  {log.scheduledTime ? ` at ${log.scheduledTime}` : ""}
                </p>
                <p className="item-meta">
                  Recorded: {formatDateTime(log.recordedAt)}
                </p>
                {log.note && (
                  <p className="item-detail muted-text">Note: {log.note}</p>
                )}

                {editingId === log._id ? (
                  <form
                    className="inline-log-form"
                    onSubmit={(e) => handleSaveEdit(e, log._id)}
                  >
                    <div className="form-grid-three">
                      <div className="form-field">
                        <label htmlFor={`edit-date-${log._id}`}>Date</label>
                        <input
                          id={`edit-date-${log._id}`}
                          type="date"
                          value={editForm.scheduledDate}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              scheduledDate: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                      <div className="form-field">
                        <label htmlFor={`edit-time-${log._id}`}>Time</label>
                        <input
                          id={`edit-time-${log._id}`}
                          type="time"
                          value={editForm.scheduledTime}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              scheduledTime: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="form-field">
                        <label htmlFor={`edit-status-${log._id}`}>Status</label>
                        <select
                          id={`edit-status-${log._id}`}
                          value={editForm.status}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              status: e.target.value,
                            })
                          }
                        >
                          <option value="taken">Taken</option>
                          <option value="skipped">Skipped</option>
                          <option value="missed">Missed</option>
                        </select>
                      </div>
                    </div>
                    <div className="form-field">
                      <label htmlFor={`edit-note-${log._id}`}>Note</label>
                      <input
                        id={`edit-note-${log._id}`}
                        type="text"
                        maxLength={500}
                        value={editForm.note}
                        onChange={(e) =>
                          setEditForm({ ...editForm, note: e.target.value })
                        }
                      />
                    </div>
                    <div className="button-row">
                      <button
                        type="submit"
                        className="small-button primary-button"
                        disabled={saving}
                      >
                        {saving ? "Saving..." : "Save Changes"}
                      </button>
                      <button
                        type="button"
                        className="small-button secondary-button"
                        onClick={() => setEditingId("")}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="button-row">
                    <button
                      type="button"
                      className="small-button secondary-button"
                      onClick={() => startEdit(log)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="small-button danger-button"
                      onClick={() => handleDelete(log)}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
