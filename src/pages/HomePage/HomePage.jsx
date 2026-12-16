import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { getEventNews } from "../../api/eventNews";
import { getEvents } from "../../api/events";
import AppLayout from "../../components/AppLayout/AppLayout";
import { clearSessionUser, loadSessionUser } from "../../utils/sessionUser";
import ContestCard from "./ContestCard";
import NewsSidebar from "./NewsSidebar";
import { classifyEvents, getRoleAccountBadge } from "./homeUtils";
import "./HomePage.css";

function HomePage() {
  const navigate = useNavigate();
  const [user] = useState(() => loadSessionUser());

  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState("");

  const [news, setNews] = useState([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState("");

  useEffect(() => {
    if (!user) return undefined;

    let cancelled = false;

    async function loadDashboard() {
      const [eventsResult, newsResult] = await Promise.all([
        getEvents().catch(() => null),
        getEventNews().catch(() => null),
      ]);

      if (cancelled) return;

      if (eventsResult?.status === 401 || newsResult?.status === 401) {
        clearSessionUser();
        navigate("/login", { replace: true });
        return;
      }

      if (!eventsResult) {
        setEventsError("Nie udało się połączyć z serwerem podczas pobierania konkursów.");
      } else if (eventsResult.ok) {
        setEvents(Array.isArray(eventsResult.data) ? eventsResult.data : []);
      } else {
        setEventsError("Nie udało się pobrać listy konkursów.");
      }
      setEventsLoading(false);

      if (!newsResult) {
        setNewsError("Nie udało się połączyć z serwerem podczas pobierania aktualności.");
      } else if (newsResult.ok) {
        setNews(Array.isArray(newsResult.data) ? newsResult.data : []);
      } else {
        setNewsError("Nie udało się pobrać aktualności.");
      }
      setNewsLoading(false);
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [navigate, user]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const { active, upcoming } = classifyEvents(events);
  const firstName = user.firstName?.trim() || "Użytkowniku";

  return (
    <AppLayout sectionLabel="Strona główna">
      <div className="home-page">
        <section className="home-banner" aria-label="Powitanie">
          <span className="home-role-pill">{getRoleAccountBadge(user.role)}</span>
          <h1>Witaj w systemie KOALA, {firstName}!</h1>
          <p>
            Sprawdź aktywne i nadchodzące edycje konkursu matematyczno-informatycznego
            oraz śledź najnowsze ogłoszenia organizatorów.
          </p>
        </section>

        <div className="home-grid">
          <div className="home-contests-column">
            <section className="contest-section" aria-labelledby="active-contests-heading">
              <div className="contest-section-header">
                <h2 id="active-contests-heading">Aktywne konkursy</h2>
                {!eventsLoading && !eventsError && (
                  <span className="count-pill is-active">{active.length}</span>
                )}
              </div>

              {eventsLoading && (
                <div className="home-empty-card">Ładowanie konkursów...</div>
              )}

              {!eventsLoading && eventsError && (
                <p className="alert alert-error" role="alert">
                  {eventsError}
                </p>
              )}

              {!eventsLoading && !eventsError && active.length === 0 && (
                <div className="home-empty-card">
                  Obecnie nie ma żadnych aktywnych konkursów.
                </div>
              )}

              {!eventsLoading && !eventsError && active.length > 0 && (
                <div className="contest-list">
                  {active.map((event) => (
                    <ContestCard key={event.id} event={event} variant="active" />
                  ))}
                </div>
              )}
            </section>

            <section className="contest-section" aria-labelledby="upcoming-contests-heading">
              <div className="contest-section-header">
                <h2 id="upcoming-contests-heading">Nadchodzące konkursy</h2>
                {!eventsLoading && !eventsError && (
                  <span className="count-pill is-upcoming">{upcoming.length}</span>
                )}
              </div>

              {eventsLoading && (
                <div className="home-empty-card">Ładowanie konkursów...</div>
              )}

              {!eventsLoading && !eventsError && upcoming.length === 0 && (
                <div className="home-empty-card">
                  Brak zaplanowanych nadchodzących konkursów.
                </div>
              )}

              {!eventsLoading && !eventsError && upcoming.length > 0 && (
                <div className="contest-list">
                  {upcoming.map((event) => (
                    <ContestCard key={event.id} event={event} variant="upcoming" />
                  ))}
                </div>
              )}
            </section>
          </div>

          <NewsSidebar news={news} loading={newsLoading} error={newsError} />
        </div>
      </div>
    </AppLayout>
  );
}

export default HomePage;
