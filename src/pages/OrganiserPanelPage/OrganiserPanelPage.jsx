import { Link, Navigate } from "react-router-dom";
import AppLayout from "../../components/AppLayout/AppLayout";
import Icon from "../../components/Icon/Icon";
import "./OrganiserPanelPage.css";
import { loadSessionUser } from "../../utils/sessionUser";
import { useEffect, useState } from "react";
import { getEvents } from "../../api/events";

function PublishedEventsList() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function fetchEvents() {
            try {
                const result = await getEvents();

                if (!active) return;

                if (result.ok && Array.isArray(result.data)) {
                    setEvents(result.data);
                } else {
                    setError("Nie udało się pobrać konkursów.");
                }
            } catch {
                if (active) {
                    setError("Nie można połączyć się z serwerem.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        fetchEvents();

        return () => {
            active = false;
        };
    }, []);

    if (loading) {
        return <p>Pobieranie konkursów...</p>;
    }

    if (error) {
        return <p role="alert">{error}</p>;
    }

    if (events.length === 0) {
        return <p>Brak opublikowanych konkursów.</p>;
    }

    return (
        <ul className="organiser-panel-event-items">
            {events.map((event) => (
                <li key={event.id}>
                    <Link to={`/events/${event.id}`}>
                        {event.name} →
                    </Link>
                </li>
            ))}
        </ul>
    );
}
function OrganiserPanelPage() {
    const user = loadSessionUser();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (user.role !== "ADMIN" && user.role !== "ORGANISER") {
        return (
            <AppLayout sectionLabel="Brak dostępu">
                <div className="organiser-panel">
                    <h1>Brak dostępu</h1>
                    <p>Nie masz uprawnień do panelu organizatora.</p>
                    <Link to="/">Wróć do strony głównej</Link>
                </div>
            </AppLayout>
        );
    }
    return (
        <AppLayout sectionLabel="Panel organizatora">
            <div className="organiser-panel">

                <div className="organiser-panel-heading">
                    <h1>Panel organizatora</h1>
                    <p>
                        Zarządzaj konkursami i aktualnościami
                        w jednym miejscu.
                    </p>
                </div>

                <div className="organiser-panel-grid">

                    <section className="organiser-panel-card">
                        <div className="organiser-panel-icon" aria-hidden="true">
                            <Icon name="trophy" size={28} />
                        </div>

                        <h2>Konkursy</h2>

                        <p>
                            Twórz nowe konkursy dla uczestników KOALA.
                        </p>

                        <Link
                            to="/events/new"
                            className="btn btn-primary organiser-panel-button"
                        >
                            <Icon name="plus" size={16} /> Dodaj konkurs
                        </Link>

                        <div className="organiser-panel-list">
                            <h3>Opublikowane konkursy</h3>
                            <PublishedEventsList />
                        </div>
                    </section>

                    <section className="organiser-panel-card">
                        <div className="organiser-panel-icon" aria-hidden="true">
                            <Icon name="megaphone" size={28} />
                        </div>

                        <h2>Aktualności</h2>

                        <p>
                            Publikuj aktualności i komunikaty
                            dla uczestników konkursu.
                        </p>

                        <Link
                            to="/content/new"
                            className="btn btn-primary organiser-panel-button"
                        >
                            <Icon name="plus" size={16} /> Dodaj aktualność
                        </Link>

                        <div className="organiser-panel-list">
                            <h3>Lista aktualności</h3>
                            <p>Lista aktualności nie została jeszcze podłączona.</p>
                        </div>
                    </section>

                </div>
            </div>
        </AppLayout>
    );
}



export default OrganiserPanelPage;