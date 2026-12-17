import { lazy, Suspense, useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { getEvent } from "../../api/events";
import { getMyTeams } from "../../api/teams";
import AppLayout from "../../components/AppLayout/AppLayout";
import { ROLES } from "../../constants/roles";
import { clearSessionUser, loadSessionUser } from "../../utils/sessionUser";
import { formatDate, getCategoryLabel } from "../HomePage/homeUtils";
import "./ContestPage.css";

// Loaded only for organisers, because it brings in the Markdown and LaTeX libraries.
const StageManager = lazy(() => import("./StageManager/StageManager"));

const EVENT_STATUS_LABELS = {
  DRAFT: "Szkic",
  PUBLISHED: "Opublikowany",
  ACTIVE: "Aktywny",
  COMPLETED: "Zakończony",
  CANCELLED: "Odwołany",
};

const TEAM_STATUS_LABELS = {
  PENDING: "Oczekuje na zatwierdzenie",
  APPROVED: "Zatwierdzona",
  REJECTED: "Odrzucona",
};

function getTeamMemberName(member) {
  if (typeof member === "string") return member;
  if (!member || typeof member !== "object") return "";

  const fullName = [member.firstName, member.lastName]
    .filter((name) => typeof name === "string" && name.trim())
    .join(" ");

  return fullName || (typeof member.name === "string" ? member.name : "");
}

function getTeamStatusLabel(status) {
  if (typeof status !== "string") return "Nie podano";
  return TEAM_STATUS_LABELS[status] ?? status;
}

function getTeamStatusClass(status) {
  if (status === "APPROVED") return "is-approved";
  if (status === "PENDING") return "is-pending";
  if (status === "REJECTED") return "is-rejected";
  return "is-unknown";
}

function getInitials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "?";
}

/** Same rule as on the server: an administrator, or the organiser who created the event. */
function canManageTasks(user, event) {
  return user.role === ROLES.ADMIN || (user.role === ROLES.ORGANISER && event.createdBy === user.id);
}

function ContestPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user] = useState(loadSessionUser);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [teamState, setTeamState] = useState({
    eventId: null,
    team: null,
    loading: true,
    error: "",
  });
  const visibleTeamState =
    teamState.eventId === id ? teamState : { team: null, loading: true, error: "" };

  useEffect(() => {
    if (!user) return undefined;

    let cancelled = false;

    async function loadEvent() {
      try {
        const result = await getEvent(id);
        if (cancelled) return;

        if (result.status === 401) {
          clearSessionUser();
          navigate("/login", { replace: true });
          return;
        }

        if (!result.ok) {
          setError(
            result.status === 404
              ? "Nie znaleziono tego konkursu."
              : "Nie udało się pobrać informacji o konkursie."
          );
        } else if (!result.data || typeof result.data !== "object") {
          setError("Serwer zwrócił nieprawidłowe informacje o konkursie.");
        } else {
          setEvent(result.data);
        }
        setLoading(false);
      } catch {
        if (!cancelled) {
          setError("Nie udało się połączyć z serwerem podczas pobierania konkursu.");
          setLoading(false);
        }
      }
    }

    loadEvent();
    return () => {
      cancelled = true;
    };
  }, [id, navigate, user]);

  useEffect(() => {
    if (user?.role !== ROLES.USER) return undefined;

    let cancelled = false;

    async function loadTeam() {
      try {
        const result = await getMyTeams();
        if (cancelled) return;

        if (result.status === 401) {
          clearSessionUser();
          navigate("/login", { replace: true });
          return;
        }

        if (!result.ok) {
          setTeamState({
            eventId: id,
            team: null,
            loading: false,
            error: "Nie udało się pobrać informacji o Twojej drużynie.",
          });
        } else if (
          !Array.isArray(result.data) ||
          !result.data.every((item) => item && typeof item.eventId === "string")
        ) {
          setTeamState({
            eventId: id,
            team: null,
            loading: false,
            error: "Serwer zwrócił nieprawidłowe informacje o drużynach.",
          });
        } else {
          const eventTeam = result.data.find((item) => item.eventId === id);
          if (eventTeam && typeof eventTeam.name !== "string") {
            setTeamState({
              eventId: id,
              team: null,
              loading: false,
              error: "Serwer zwrócił nieprawidłowe informacje o drużynie.",
            });
          } else {
            setTeamState({
              eventId: id,
              team: eventTeam ?? null,
              loading: false,
              error: "",
            });
          }
        }
      } catch {
        if (!cancelled) {
          setTeamState({
            eventId: id,
            team: null,
            loading: false,
            error: "Nie udało się połączyć z serwerem podczas pobierania drużyny.",
          });
        }
      }
    }

    loadTeam();
    return () => {
      cancelled = true;
    };
  }, [id, navigate, user]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AppLayout sectionLabel="Strona konkursu">
      <div className="contest-page">
        <Link to="/" className="contest-back-link">
          ← Wróć do konkursów
        </Link>

        {loading && (
          <div className="contest-state-card" role="status">
            Ładowanie informacji o konkursie...
          </div>
        )}

        {!loading && error && (
          <div className="contest-state-card contest-state-error" role="alert">
            <h1>Nie można wyświetlić konkursu</h1>
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && event && (
          <>
            <section className="contest-hero">
              <span className="eyebrow">{getCategoryLabel(event.participantCategory)}</span>
              <h1>{event.name}</h1>
              {event.description && <p>{event.description}</p>}
              <span className="contest-status">
                {EVENT_STATUS_LABELS[event.status] ?? event.status}
              </span>
              {user.role === ROLES.USER &&
                !visibleTeamState.loading &&
                !visibleTeamState.error &&
                !visibleTeamState.team && (
                <Link
                  to={`/events/${encodeURIComponent(event.id)}/teams/new`}
                  className="btn btn-secondary contest-team-link"
                >
                  Zgłoś drużynę
                </Link>
              )}
              {user.role === ROLES.USER && (
                <Link
                  to={`/events/${encodeURIComponent(event.id)}/tasks`}
                  className="btn btn-primary contest-tasks-link"
                >
                  Zacznij wykonywać zadania
                </Link>
              )}
            </section>

            {user.role === ROLES.USER && (
              <section className="contest-details-card contest-team-card">
                <h2>Twoja drużyna</h2>
                {visibleTeamState.loading && <p role="status">Sprawdzanie drużyny...</p>}
                {!visibleTeamState.loading && visibleTeamState.error && (
                  <p className="contest-team-error" role="alert">
                    {visibleTeamState.error}
                  </p>
                )}
                {!visibleTeamState.loading &&
                  !visibleTeamState.error &&
                  visibleTeamState.team && (
                    <div className="contest-team-info">
                      <div className="contest-team-overview">
                        <span className="contest-team-avatar" aria-hidden="true">
                          {getInitials(visibleTeamState.team.name)}
                        </span>
                        <div className="contest-team-heading">
                          <h3 className="contest-team-name">{visibleTeamState.team.name}</h3>
                          {(typeof visibleTeamState.team.schoolName === "string" ||
                            typeof visibleTeamState.team.school?.name === "string") && (
                            <p>
                              {typeof visibleTeamState.team.schoolName === "string" &&
                              visibleTeamState.team.schoolName
                                ? visibleTeamState.team.schoolName
                                : visibleTeamState.team.school.name}
                            </p>
                          )}
                        </div>
                        <span
                          className={`contest-team-status ${getTeamStatusClass(
                            visibleTeamState.team.status,
                          )}`}
                        >
                          {getTeamStatusLabel(visibleTeamState.team.status)}
                        </span>
                      </div>
                      <div className="contest-team-members">
                        <h4>Skład drużyny</h4>
                        {Array.isArray(visibleTeamState.team.members) &&
                        visibleTeamState.team.members.length > 0 ? (
                          <ul>
                            {visibleTeamState.team.members.map((member, index) => {
                              const memberName = getTeamMemberName(member);
                              const key =
                                typeof member?.id === "string"
                                  ? member.id
                                  : `${memberName}-${index}`;

                              return (
                                <li key={key}>
                                  <span className="contest-member-avatar" aria-hidden="true">
                                    {memberName ? getInitials(memberName) : "?"}
                                  </span>
                                  <span>{memberName || "Dane członka niedostępne"}</span>
                                </li>
                              );
                            })}
                          </ul>
                        ) : (
                          <p>Informacje o członkach nie są dostępne.</p>
                        )}
                      </div>
                    </div>
                  )}
                {!visibleTeamState.loading &&
                  !visibleTeamState.error &&
                  !visibleTeamState.team && (
                    <p>Nie masz jeszcze drużyny zgłoszonej do tego konkursu.</p>
                  )}
              </section>
            )}

            {canManageTasks(user, event) && (
              <Suspense fallback={<div role="status">Ładowanie etapów i zadań...</div>}>
                <StageManager key={event.id} eventId={event.id} />
              </Suspense>
            )}

            <div className="contest-details-grid">
              <section className="contest-details-card">
                <h2>Terminy konkursu</h2>
                <dl>
                  <div>
                    <dt>Rozpoczęcie</dt>
                    <dd>{formatDate(event.startDate) || "Nie podano"}</dd>
                  </div>
                  <div>
                    <dt>Zakończenie</dt>
                    <dd>{formatDate(event.endDate) || "Nie podano"}</dd>
                  </div>
                  <div>
                    <dt>Koniec rejestracji</dt>
                    <dd>{formatDate(event.registrationDeadline) || "Nie podano"}</dd>
                  </div>
                </dl>
              </section>

              <section className="contest-details-card">
                <h2>Informacje organizacyjne</h2>
                <dl>
                  <div>
                    <dt>Kategoria uczestników</dt>
                    <dd>{getCategoryLabel(event.participantCategory)}</dd>
                  </div>
                  <div>
                    <dt>Maksymalna liczba drużyn</dt>
                    <dd>{event.maxTeams}</dd>
                  </div>
                </dl>
              </section>
            </div>

            {event.participantNotes && (
              <section className="contest-details-card contest-participant-notes">
                <h2>Informacje dla uczestników</h2>
                <p>{event.participantNotes}</p>
              </section>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}

export default ContestPage;
