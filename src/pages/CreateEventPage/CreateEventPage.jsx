import AppLayout from "../../components/AppLayout/AppLayout";
import Icon from "../../components/Icon/Icon";
import CreateEventForm from "./CreateEventForm";
import EventSidebar from "./EventSidebar";
import "./CreateEventPage.css";

function CreateEventPage() {
  return (
    <AppLayout sectionLabel="Panel organizatora">
      <div className="create-event-page">
        <a href="/" className="text-back">
          <Icon name="back" /> Wróć
        </a>

        <div className="page-heading">
          <div>
            <span className="page-eyebrow">Nowy konkurs</span>
            <h1>Utwórz konkurs</h1>
            <p>Wprowadź informacje potrzebne do uruchomienia nowego konkursu KOALA.</p>
          </div>
          <div className="draft-badge">
            <span /> Wersja robocza
          </div>
        </div>

        <div className="layout-grid">
          <CreateEventForm />
          <EventSidebar />
        </div>
      </div>
    </AppLayout>
  );
}

export default CreateEventPage;
