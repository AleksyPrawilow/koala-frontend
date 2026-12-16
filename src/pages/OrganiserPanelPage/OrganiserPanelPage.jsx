import { Link, Navigate } from "react-router-dom";
import AppLayout from "../../components/AppLayout/AppLayout";
import "./OrganiserPanelPage.css";
import { loadSessionUser } from "../../utils/sessionUser";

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
                        <div className="organiser-panel-icon">
                            🏆
                        </div>

                        <h2>Konkursy</h2>

                        <p>
                            Twórz nowe konkursy dla uczestników KOALA.
                        </p>

                        <Link
                            to="/events/new"
                            className="organiser-panel-button"
                        >
                            + Dodaj konkurs
                        </Link>

                        <div className="organiser-panel-list">
                            <h3>Lista konkursów</h3>
                            <p>Lista konkursów nie została jeszcze podłączona.</p>
                        </div>
                    </section>

                    <section className="organiser-panel-card">
                        <div className="organiser-panel-icon">
                            📰
                        </div>

                        <h2>Aktualności</h2>

                        <p>
                            Publikuj aktualności i komunikaty
                            dla uczestników konkursu.
                        </p>

                        <Link
                            to="/content/new"
                            className="organiser-panel-button"
                        >
                            + Dodaj aktualność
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