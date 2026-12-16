import { Link } from "react-router-dom";
import Icon from "../../components/Icon/Icon";
import { formatDate, getCategoryLabel } from "./homeUtils";

/** Clickable competition card linking to the event details view (/events/:id). */
function ContestCard({ event, variant }) {
  const isActive = variant === "active";

  return (
    <Link to={`/events/${event.id}`} className="contest-card">
      <div className="contest-card-header">
        <div className="contest-badges">
          <span className={`contest-status-badge ${isActive ? "is-active" : "is-upcoming"}`}>
            <span className="contest-status-dot" aria-hidden="true" />
            {isActive ? "Aktywny" : "Nadchodzący"}
          </span>

          <span className="contest-category-badge">
            {getCategoryLabel(event.participantCategory)}
          </span>
        </div>

        <span className="contest-cta">
          <span>{isActive ? "Szczegóły" : "Wkrótce"}</span>
          <Icon name="next" size={16} />
        </span>
      </div>

      <h3 className="contest-title">{event.name}</h3>

      <div className="contest-meta">
        <span>
          <Icon name="calendar" size={15} />
          {isActive
            ? `${formatDate(event.startDate)} – ${formatDate(event.endDate)}`
            : `Start: ${formatDate(event.startDate)}`}
        </span>

        <span>
          <Icon name="clock" size={15} />
          Zapisy do {formatDate(event.registrationDeadline)}
        </span>

        <span>
          <Icon name="users" size={15} />
          Limit: {event.maxTeams} drużyn
        </span>
      </div>

      {event.description && (
        <p className="contest-description">{event.description}</p>
      )}
    </Link>
  );
}

export default ContestCard;
