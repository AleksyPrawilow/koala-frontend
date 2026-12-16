import { Link, useParams, useSearchParams } from "react-router-dom";
import AppLayout from "../../components/AppLayout/AppLayout";
import Icon from "../../components/Icon/Icon";
import CreateTeamForm from "./CreateTeamForm";
import TeamSidebar from "./TeamSidebar";
import "./CreateTeamPage.css";

function CreateTeamPage() {
  const { id: routeEventId } = useParams();
  const [searchParams] = useSearchParams();
  const eventId = routeEventId || searchParams.get("eventId");

  return (
    <AppLayout sectionLabel="Panel ucznia">
      <div className="create-team-page">
        <Link to="/" className="text-back">
          <Icon name="back" /> Wróć do panelu
        </Link>

        <div className="page-heading">
          <div>
            <span className="eyebrow">Twoja drużyna</span>
            <h1>Utwórz drużynę</h1>
            <p>Zbierz drużynę i zgłoś ją do konkursu KOALA.</p>
          </div>

          <div className="step-pill" aria-label="Krok 1 z 1: Dane drużyny">
            <span className="step-circle">1</span>
            <div>
              <small>KROK 1 Z 1</small>
              <strong>Dane drużyny</strong>
            </div>
          </div>
        </div>

        {eventId ? (
          <div className="layout-grid">
            <CreateTeamForm eventId={eventId} />
            <TeamSidebar />
          </div>
        ) : (
          <section className="create-team-missing-event">
            <h2>Wybierz konkurs</h2>
            <p>
              Aby zgłosić drużynę, otwórz stronę wybranego konkursu i rozpocznij rejestrację
              stamtąd. Drużyna musi być przypisana do konkretnego konkursu.
            </p>
            <Link to="/" className="btn btn-primary">
              Przejdź do konkursów
            </Link>
          </section>
        )}
      </div>
    </AppLayout>
  );
}

export default CreateTeamPage;
