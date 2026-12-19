import { useCallback, useEffect, useState } from "react";
import EmptyState from "../components/EmptyState.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import {
  createReminder,
  createReminderLog,
  deleteReminder,
  fetchReminders,
  updateReminder,
  updateReminderStatus,
} from "../services/api.js";
import {
  formatDate,
  formatStatusLabel,
  getTodayInputValue,
  toDateInputValue,
} from "../utils/formatters.js";

const EMPTY_FORM = {
  medicineName: "",
  dosageInstructions: "",
  scheduleText: "",
  reminderTimes: ["08:00"],
  startDate: "",
  endDate: "",
  notes: "",
};

export default function RemindersPage() {
  const [reminders, setReminders] = useState([]);
  const [filterStatus, setFilterStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState("");
  const [saving, setSaving] = useState(false);

  const [logTargetId, setLogTargetId] = useState("");
  const [logForm, setLogForm] = useState({
    scheduledDate: getTodayInputValue(),
    scheduledTime: "",
    status: "taken",
    note: "",
  });
  const [savingLog, setSavingLog] = useState(false);

  const loadReminders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchReminders(filterStatus);
      setReminders(data.reminders || []);
    } catch (err) {
      setError(err.message || "Could not load medicine reminders.");
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => {
    loadReminders();
  }, [loadReminders]);

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId("");
  }

  function handleTimeChange(index, value) {
    setForm((prev) => {
      const updated = [...prev.reminderTimes];
      updated[index] = value;
      return { ...prev, reminderTimes: updated };
    });
  }

  function handleAddTime() {
    if (form.reminderTimes.length >= 12) return;
    setForm((prev) => ({
      ...prev,
      reminderTimes: [...prev.reminderTimes, ""],
    }));
  }

  function handleRemoveTime(index) {
    if (form.reminderTimes.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      reminderTimes: prev.reminderTimes.filter((_, i) => i !== index),
    }));
  }

  function handleStartEdit(reminder) {
    setError("");
    setSuccess("");
    setEditingId(reminder._id);
    setForm({
      medicineName: reminder.medicineName || "",
      dosageInstructions: reminder.dosageInstructions || "",
      scheduleText: reminder.scheduleText || "",
      reminderTimes:
        reminder.reminderTimes && reminder.reminderTimes.length > 0
          ? [...reminder.reminderTimes]
          : ["08:00"],
      startDate: toDateInputValue(reminder.startDate),
      endDate: toDateInputValue(reminder.endDate),
      notes: reminder.notes || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const cleanedTimes = form.reminderTimes
      .map((t) => t.trim())
      .filter(Boolean);

    if (!form.medicineName.trim()) {
      setError("Please enter the medicine or reminder name.");
      return;
    }
    if (!form.scheduleText.trim()) {
      setError("Please enter the schedule description as directed.");
      return;
    }
    if (cleanedTimes.length === 0) {
      setError("Please provide at least one reminder time (HH:MM).");
      return;
    }
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      setError("End date cannot be earlier than start date.");
      return;
    }

    const payload = {
      medicineName: form.medicineName.trim(),
      dosageInstructions: form.dosageInstructions.trim(),
      scheduleText: form.scheduleText.trim(),
      reminderTimes: cleanedTimes,
      startDate: form.startDate || null,
      endDate: form.endDate || null,
      notes: form.notes.trim(),
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateReminder(editingId, payload);
        setSuccess("Medicine reminder updated.");
      } else {
        await createReminder(payload);
        setSuccess("Medicine reminder added.");
      }
      resetForm();
      await loadReminders();
    } catch (err) {
      setError(err.message || "Could not save reminder.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(reminder) {
    setError("");
    setSuccess("");
    const nextStatus = reminder.status === "active" ? "paused" : "active";

    try {
      await updateReminderStatus(reminder._id, nextStatus);
      setSuccess(
        `"${reminder.medicineName}" is now ${nextStatus}.`
      );
      await loadReminders();
    } catch (err) {
      setError(err.message || "Could not update reminder status.");
    }
  }

  async function handleDelete(reminder) {
    const confirmed = window.confirm(
      `Delete reminder "${reminder.medicineName}"? Past history logs will remain saved.`
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");
    try {
      await deleteReminder(reminder._id);
      if (editingId === reminder._id) resetForm();
      if (logTargetId === reminder._id) setLogTargetId("");
      setSuccess("Medicine reminder deleted.");
      await loadReminders();
    } catch (err) {
      setError(err.message || "Could not delete reminder.");
    }
  }

  function openLogPanel(reminder) {
    setLogTargetId(reminder._id);
    setLogForm({
      scheduledDate: getTodayInputValue(),
      scheduledTime: reminder.reminderTimes?.[0] || "",
      status: "taken",
      note: "",
    });
  }

  async function handleSaveLog(event, reminder) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSavingLog(true);

    try {
      await createReminderLog({
        reminderId: reminder._id,
        scheduledDate: logForm.scheduledDate,
        scheduledTime: logForm.scheduledTime,
        status: logForm.status,
        note: logForm.note.trim(),
      });
      setLogTargetId("");
      setSuccess(
        `Logged "${reminder.medicineName}" as ${logForm.status}.`
      );
    } catch (err) {
      setError(err.message || "Could not save reminder log.");
    } finally {
      setSavingLog(false);
    }
  }

  return (
    <div className="page-stack">
      <div>
        <h1 className="page-title">Medicine Reminders</h1>
        <p className="muted-text">
          Enter schedule and instruction details exactly as given by your
          qualified healthcare professional or existing prescription. MediCare
          stores what you enter without altering or recommending doses.
        </p>
      </div>

      <StatusMessage
        type="success"
        message={success}
        onDismiss={() => setSuccess("")}
      />
      <StatusMessage type="error" message={error} onDismiss={() => setError("")} />

      <section className="card" aria-labelledby="reminder-form-heading">
        <h2 id="reminder-form-heading">
          {editingId ? "Edit Reminder" : "Add Medicine Reminder"}
        </h2>

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="form-grid-two">
            <div className="form-field">
              <label htmlFor="rem-name">Medicine / Reminder Name *</label>
              <input
                id="rem-name"
                type="text"
                maxLength={150}
                value={form.medicineName}
                onChange={(e) =>
                  setForm({ ...form, medicineName: e.target.value })
                }
                placeholder="Enter name as shown on your label"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="rem-schedule">Schedule Description *</label>
              <input
                id="rem-schedule"
                type="text"
                maxLength={300}
                value={form.scheduleText}
                onChange={(e) =>
                  setForm({ ...form, scheduleText: e.target.value })
                }
                placeholder="Enter schedule exactly as instructed"
                required
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="rem-instructions">
              Instructions (exactly as provided)
            </label>
            <input
              id="rem-instructions"
              type="text"
              maxLength={300}
              value={form.dosageInstructions}
              onChange={(e) =>
                setForm({ ...form, dosageInstructions: e.target.value })
              }
              placeholder="Optional personal note copied from your prescription"
            />
          </div>

          <div className="form-field">
            <label>Reminder Times (24-hour HH:MM) *</label>
            <div className="times-list">
              {form.reminderTimes.map((timeValue, index) => (
                <div key={index} className="time-row">
                  <input
                    type="time"
                    aria-label={`Reminder time ${index + 1}`}
                    value={timeValue}
                    onChange={(e) => handleTimeChange(index, e.target.value)}
                    required
                  />
                  {form.reminderTimes.length > 1 && (
                    <button
                      type="button"
                      className="secondary-button small-button"
                      onClick={() => handleRemoveTime(index)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              {form.reminderTimes.length < 12 && (
                <button
                  type="button"
                  className="secondary-button small-button"
                  onClick={handleAddTime}
                >
                  + Add Time
                </button>
              )}
            </div>
          </div>

          <div className="form-grid-two">
            <div className="form-field">
              <label htmlFor="rem-start">Start Date (optional)</label>
              <input
                id="rem-start"
                type="date"
                value={form.startDate}
                onChange={(e) =>
                  setForm({ ...form, startDate: e.target.value })
                }
              />
            </div>

            <div className="form-field">
              <label htmlFor="rem-end">End Date (optional)</label>
              <input
                id="rem-end"
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="rem-notes">Personal Notes (optional)</label>
            <textarea
              id="rem-notes"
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
                  : "Add Reminder"}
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

      <section className="card" aria-labelledby="reminder-list-heading">
        <div className="section-header">
          <h2 id="reminder-list-heading">Your Reminders</h2>
          <div className="filter-group">
            <label htmlFor="reminder-status-filter" className="filter-label">
              Filter:
            </label>
            <select
              id="reminder-status-filter"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="">All</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p className="muted-text" aria-live="polite">
            Loading reminders...
          </p>
        ) : reminders.length === 0 ? (
          <EmptyState
            title="No medicine reminders found"
            description={
              filterStatus
                ? "Try switching the status filter to view other reminders."
                : "Use the form above to add your first personal reminder entry."
            }
          />
        ) : (
          <ul className="item-list">
            {reminders.map((reminder) => (
              <li key={reminder._id} className="item-card">
                <div className="item-top-row">
                  <h3>{reminder.medicineName}</h3>
                  <span className={`badge badge-${reminder.status}`}>
                    {formatStatusLabel(reminder.status)}
                  </span>
                </div>
                <p className="item-detail">
                  <strong>Schedule:</strong> {reminder.scheduleText}
                </p>
                {reminder.dosageInstructions && (
                  <p className="item-detail">
                    <strong>Instructions:</strong> {reminder.dosageInstructions}
                  </p>
                )}
                <p className="item-meta">
                  Times: {(reminder.reminderTimes || []).join(", ")}
                  {reminder.startDate
                    ? ` | Start: ${formatDate(reminder.startDate)}`
                    : ""}
                  {reminder.endDate
                    ? ` | End: ${formatDate(reminder.endDate)}`
                    : ""}
                </p>
                {reminder.notes && (
                  <p className="item-detail muted-text">
                    Notes: {reminder.notes}
                  </p>
                )}

                <div className="button-row">
                  <button
                    type="button"
                    className="small-button primary-button"
                    onClick={() => openLogPanel(reminder)}
                  >
                    Log Status
                  </button>
                  <button
                    type="button"
                    className="small-button secondary-button"
                    onClick={() => handleStartEdit(reminder)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="small-button secondary-button"
                    onClick={() => handleToggleStatus(reminder)}
                  >
                    {reminder.status === "active" ? "Pause" : "Resume"}
                  </button>
                  <button
                    type="button"
                    className="small-button danger-button"
                    onClick={() => handleDelete(reminder)}
                  >
                    Delete
                  </button>
                </div>

                {logTargetId === reminder._id && (
                  <form
                    className="inline-log-form"
                    onSubmit={(e) => handleSaveLog(e, reminder)}
                  >
                    <h4>Record Status for {reminder.medicineName}</h4>
                    <div className="form-grid-three">
                      <div className="form-field">
                        <label htmlFor={`log-date-${reminder._id}`}>Date</label>
                        <input
                          id={`log-date-${reminder._id}`}
                          type="date"
                          value={logForm.scheduledDate}
                          onChange={(e) =>
                            setLogForm({
                              ...logForm,
                              scheduledDate: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                      <div className="form-field">
                        <label htmlFor={`log-time-${reminder._id}`}>Time</label>
                        <input
                          id={`log-time-${reminder._id}`}
                          type="time"
                          value={logForm.scheduledTime}
                          onChange={(e) =>
                            setLogForm({
                              ...logForm,
                              scheduledTime: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="form-field">
                        <label htmlFor={`log-status-${reminder._id}`}>
                          Status
                        </label>
                        <select
                          id={`log-status-${reminder._id}`}
                          value={logForm.status}
                          onChange={(e) =>
                            setLogForm({ ...logForm, status: e.target.value })
                          }
                        >
                          <option value="taken">Taken</option>
                          <option value="skipped">Skipped</option>
                          <option value="missed">Missed</option>
                        </select>
                      </div>
                    </div>
                    <div className="form-field">
                      <label htmlFor={`log-note-${reminder._id}`}>
                        Note (optional)
                      </label>
                      <input
                        id={`log-note-${reminder._id}`}
                        type="text"
                        maxLength={500}
                        value={logForm.note}
                        onChange={(e) =>
                          setLogForm({ ...logForm, note: e.target.value })
                        }
                      />
                    </div>
                    <div className="button-row">
                      <button
                        type="submit"
                        className="small-button primary-button"
                        disabled={savingLog}
                      >
                        {savingLog ? "Saving..." : "Save Log"}
                      </button>
                      <button
                        type="button"
                        className="small-button secondary-button"
                        onClick={() => setLogTargetId("")}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
