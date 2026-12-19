import { Link } from "react-router-dom";

/**
 * Friendly empty-state block shown when a user has no records yet.
 */
export default function EmptyState({ title, description, actionLabel, actionTo }) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      <p>{description}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="secondary-button inline-link">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
