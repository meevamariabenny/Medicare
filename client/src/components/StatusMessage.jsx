/**
 * Accessible inline feedback banner for success, error, and info states.
 */
export default function StatusMessage({ type = "info", message, onDismiss }) {
  if (!message) return null;

  const role = type === "error" ? "alert" : "status";

  return (
    <div className={`status-box status-${type}`} role={role}>
      <span>{message}</span>
      {onDismiss && (
        <button
          type="button"
          className="dismiss-button"
          onClick={onDismiss}
          aria-label="Dismiss message"
        >
          Close
        </button>
      )}
    </div>
  );
}
