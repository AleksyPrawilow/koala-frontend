import FieldHint from "../../components/FormField/FieldHint";
import FieldLabel from "../../components/FormField/FieldLabel";
import FormField from "../../components/FormField/FormField";
import Icon from "../../components/Icon/Icon";
import CreationSuccess from "../../components/CreationSuccess/CreationSuccess";
import CategoryPicker from "./CategoryPicker";
import FormSection from "./FormSection";
import { LIMITS } from "./limits";
import { useCreateEventForm } from "./useCreateEventForm";

function CreateEventForm() {
  const { form, errors, serverError, createdEvent, loading, setField, handleChange, handleSubmit, resetForm } =
    useCreateEventForm();

  const invalid = (name) => (errors[name] ? "invalid" : undefined);

  if (createdEvent) {
    return (
      <CreationSuccess
        title="Konkurs został utworzony"
        description={`„${createdEvent.name}” został zapisany jako wersja robocza.`}
        to={`/events/${encodeURIComponent(createdEvent.id)}`}
        linkLabel="Przejdź do konkursu"
      />
    );
  }

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      <FormSection
        number="01"
        icon="trophy"
        title="Informacje podstawowe"
        description="Określ nazwę, odbiorców i najważniejsze założenia konkursu."
      >
        <FormField id="name" label={<FieldLabel text="Nazwa konkursu" required />} error={errors.name}>
          <input
            id="name"
            name="name"
            className={invalid("name")}
            maxLength={LIMITS.name}
            placeholder="np. KOALA 2026 — szkoły podstawowe"
            value={form.name}
            onChange={handleChange}
          />
          <FieldHint length={form.name.length} maxLength={LIMITS.name}>
            Nazwa będzie widoczna dla uczestników i opiekunów.
          </FieldHint>
        </FormField>

        <FormField
          id="description"
          label={<FieldLabel text="Krótki opis konkursu" />}
          error={errors.description}
        >
          <textarea
            id="description"
            name="description"
            className={invalid("description")}
            rows={4}
            maxLength={LIMITS.description}
            placeholder="Opisz tematykę i główny cel konkursu…"
            value={form.description}
            onChange={handleChange}
          />
          <FieldHint length={form.description.length} maxLength={LIMITS.description}>
            Zwięzły opis pomoże uczestnikom poznać charakter konkursu.
          </FieldHint>
        </FormField>

        <div className="form-row">
          <FormField
            label={<FieldLabel text="Kategoria uczestników" required />}
            error={errors.participantCategory}
          >
            <CategoryPicker
              value={form.participantCategory}
              onChange={(value) => setField("participantCategory", value)}
              invalid={Boolean(errors.participantCategory)}
            />
          </FormField>

          <FormField
            id="maxTeams"
            label={<FieldLabel text="Maksymalna liczba drużyn" required />}
            error={errors.maxTeams}
          >
            <div className="input-with-icon">
              <Icon name="users" size={19} />
              <input
                id="maxTeams"
                name="maxTeams"
                type="number"
                min={1}
                max={LIMITS.maxTeams}
                className={invalid("maxTeams")}
                placeholder="np. 30"
                value={form.maxTeams}
                onChange={handleChange}
              />
            </div>
            <FieldHint>Po osiągnięciu limitu rejestracja zostanie zamknięta.</FieldHint>
          </FormField>
        </div>
      </FormSection>

      <FormSection
        number="02"
        icon="calendar"
        title="Terminy"
        description="Ustal ramy czasowe konkursu oraz zapisów."
      >
        <div className="date-group-title">
          <span className="timeline-dot filled" />
          <div>
            <strong>Czas trwania konkursu</strong>
            <small>Od pierwszego do ostatniego dnia konkursu</small>
          </div>
        </div>

        <div className="form-row">
          <FormField
            id="startDate"
            label={<FieldLabel text="Rozpoczęcie konkursu" required />}
            error={errors.startDate}
          >
            <div className="input-with-icon">
              <Icon name="calendar" />
              <input
                id="startDate"
                name="startDate"
                type="date"
                className={invalid("startDate")}
                value={form.startDate}
                onChange={handleChange}
              />
            </div>
          </FormField>

          <FormField
            id="endDate"
            label={<FieldLabel text="Zakończenie konkursu" required />}
            error={errors.endDate}
          >
            <div className="input-with-icon">
              <Icon name="calendar" />
              <input
                id="endDate"
                name="endDate"
                type="date"
                min={form.startDate || undefined}
                className={invalid("endDate")}
                value={form.endDate}
                onChange={handleChange}
              />
            </div>
          </FormField>
        </div>

        <div className="timeline-connector" />

        <div className="date-group-title">
          <span className="timeline-dot" />
          <div>
            <strong>Rejestracja drużyn</strong>
            <small>Do tego momentu kapitanowie mogą zgłaszać drużyny</small>
          </div>
        </div>

        <div className="form-row">
          <FormField
            id="registrationDeadline"
            label={<FieldLabel text="Koniec rejestracji" required />}
            error={errors.registrationDeadline}
          >
            <div className="input-with-icon">
              <Icon name="clock" />
              <input
                id="registrationDeadline"
                name="registrationDeadline"
                type="datetime-local"
                className={invalid("registrationDeadline")}
                value={form.registrationDeadline}
                onChange={handleChange}
              />
            </div>
          </FormField>
        </div>

        <div className="date-info">
          <Icon name="info" size={17} />
          <span>
            Rejestracja może trwać jeszcze w trakcie I etapu (zgodnie z regulaminem do 6. dnia), ale
            musi się zakończyć najpóźniej w dniu zakończenia konkursu.
          </span>
        </div>
      </FormSection>

      <FormSection
        number="03"
        icon="document"
        title="Dodatkowe informacje"
        description="Dodaj wskazówki przydatne uczestnikom."
      >
        <FormField
          id="participantNotes"
          label={<FieldLabel text="Uwagi dla uczestników" />}
          error={errors.participantNotes}
        >
          <textarea
            id="participantNotes"
            name="participantNotes"
            className={invalid("participantNotes")}
            rows={4}
            maxLength={LIMITS.participantNotes}
            placeholder="Dodaj ważne informacje organizacyjne…"
            value={form.participantNotes}
            onChange={handleChange}
          />
          <FieldHint length={form.participantNotes.length} maxLength={LIMITS.participantNotes}>
            Uwagi pojawią się na stronie konkursu.
          </FieldHint>
        </FormField>
      </FormSection>

      {serverError && (
        <p className="alert alert-error form-card-alert" role="alert">
          {serverError}
        </p>
      )}

      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={resetForm}>
          Anuluj
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Tworzenie…" : "Utwórz konkurs"}
          {!loading && <Icon name="next" />}
        </button>
      </div>
    </form>
  );
}

export default CreateEventForm;
