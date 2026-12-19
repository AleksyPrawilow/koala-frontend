import FieldHint from "../../components/FormField/FieldHint";
import FieldLabel from "../../components/FormField/FieldLabel";
import FormField from "../../components/FormField/FormField";
import Icon from "../../components/Icon/Icon";
import CreationSuccess from "../../components/CreationSuccess/CreationSuccess";
import { getUserInitials } from "../../utils/sessionUser";
import { useCreateTeamForm } from "./useCreateTeamForm";
import { MAX_MEMBER_NAME_LENGTH, MAX_TEAM_NAME_LENGTH } from "./validation";

const MEMBER_PLACEHOLDERS = [
  { firstName: "np. Michał", lastName: "np. Nowak" },
  { firstName: "np. Lena", lastName: "np. Zielińska" },
  { firstName: "np. Kacper", lastName: "np. Wiśniewski" },
];

function CreateTeamForm({ eventId }) {
  const {
    form,
    errors,
    serverError,
    createdTeam,
    loading,
    captain,
    selectedSchool,
    schools,
    totalMembersCount,
    canAddFourthMember,
    handleFieldChange,
    handleMemberChange,
    addFourthMember,
    removeFourthMember,
    resetForm,
    handleSubmit,
  } = useCreateTeamForm(eventId);

  const captainFullName = captain
    ? `${captain.firstName ?? ""} ${captain.lastName ?? ""}`.trim() || "Zalogowany uczeń"
    : "Zalogowany uczeń";
  const captainEmail = captain?.email ?? "Dane konta zostaną pobrane z aktywnej sesji";

  if (createdTeam) {
    return (
      <CreationSuccess
        title="Drużyna została zgłoszona"
        description={`„${createdTeam.name}” została zgłoszona do konkursu.`}
        to={`/events/${encodeURIComponent(eventId)}`}
        linkLabel="Przejdź do konkursu"
      />
    );
  }

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      {/* 01. Informacje o drużynie */}
      <section className="form-section">
        <div className="section-heading">
          <div className="section-badge" aria-hidden="true">
            01
          </div>
          <div>
            <h2>Informacje o drużynie</h2>
            <p>Podaj nazwę oraz szkołę, którą reprezentujecie.</p>
          </div>
        </div>

        <FormField
          id="team-name"
          label={<FieldLabel text="Nazwa drużyny" required />}
          error={errors.name}
        >
          <input
            id="team-name"
            name="name"
            type="text"
            maxLength={MAX_TEAM_NAME_LENGTH}
            placeholder="np. Matematyczne Koale"
            value={form.name}
            onChange={handleFieldChange}
            className={errors.name ? "invalid" : undefined}
          />
          <FieldHint length={form.name.length} maxLength={MAX_TEAM_NAME_LENGTH}>
            Wybierzcie nazwę, po której łatwo Was rozpoznać.
          </FieldHint>
        </FormField>

        <div className="form-row">
          <FormField
            id="team-school"
            label={<FieldLabel text="Szkoła" required />}
            error={errors.schoolId}
          >
            <select
              id="team-school"
              name="schoolId"
              value={form.schoolId}
              onChange={handleFieldChange}
              className={errors.schoolId ? "invalid" : undefined}
            >
              <option value="">Wybierz szkołę</option>
              {schools.map((school) => (
                <option key={school.id} value={school.id}>
                  {school.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField id="team-category" label="Kategoria konkursowa">
            <input
              id="team-category"
              type="text"
              readOnly
              value={selectedSchool?.categoryLabel ?? ""}
              placeholder="Uzupełni się automatycznie"
              className="readonly-input"
            />
            <FieldHint>Kategoria wynika z typu wybranej szkoły.</FieldHint>
          </FormField>
        </div>
      </section>

      {/* 02. Kapitan drużyny */}
      <section className="form-section">
        <div className="section-heading">
          <div className="section-badge" aria-hidden="true">
            02
          </div>
          <div>
            <h2>Kapitan drużyny</h2>
            <p>Jako osoba tworząca drużynę automatycznie zostajesz jej kapitanem.</p>
          </div>
        </div>

        <div className="captain-card">
          <div className="captain-identity">
            <div className="captain-avatar" aria-hidden="true">
              {getUserInitials(captain)}
            </div>
            <div>
              <div className="captain-name-row">
                <strong>{captainFullName}</strong>
                <span className="captain-pill">
                  <Icon name="check" size={12} /> Ty • kapitan
                </span>
              </div>
              <span className="captain-email">{captainEmail}</span>
            </div>
          </div>

          <span className="captain-verified">
            <Icon name="shield" size={15} /> Konto zweryfikowane
          </span>
        </div>
      </section>

      {/* 03. Członkowie drużyny */}
      <section className="form-section">
        <div className="section-heading section-heading-spread">
          <div className="section-heading-left">
            <div className="section-badge" aria-hidden="true">
              03
            </div>
            <div>
              <h2>Członkowie drużyny</h2>
              <p>Dodaj jeszcze dwie lub trzy osoby z tej samej szkoły.</p>
            </div>
          </div>
          <span className="members-counter">{totalMembersCount}/4 osoby</span>
        </div>

        <div className="members-list">
          {form.members.map((member, index) => {
            const memberNumber = index + 2;
            const placeholders = MEMBER_PLACEHOLDERS[index] ?? MEMBER_PLACEHOLDERS[0];
            const firstNameError = errors[`members.${index}.firstName`];
            const lastNameError = errors[`members.${index}.lastName`];

            return (
              <div key={memberNumber} className="member-card">
                <div className="member-number" aria-hidden="true">
                  {memberNumber}
                </div>

                <div className="member-fields form-row">
                  <FormField
                    id={`member-${memberNumber}-firstName`}
                    label={<FieldLabel text="Imię" required />}
                    error={firstNameError}
                  >
                    <input
                      id={`member-${memberNumber}-firstName`}
                      type="text"
                      maxLength={MAX_MEMBER_NAME_LENGTH}
                      placeholder={placeholders.firstName}
                      value={member.firstName}
                      onChange={(event) =>
                        handleMemberChange(index, "firstName", event.target.value)
                      }
                      className={firstNameError ? "invalid" : undefined}
                    />
                  </FormField>

                  <FormField
                    id={`member-${memberNumber}-lastName`}
                    label={<FieldLabel text="Nazwisko" required />}
                    error={lastNameError}
                  >
                    <input
                      id={`member-${memberNumber}-lastName`}
                      type="text"
                      maxLength={MAX_MEMBER_NAME_LENGTH}
                      placeholder={placeholders.lastName}
                      value={member.lastName}
                      onChange={(event) =>
                        handleMemberChange(index, "lastName", event.target.value)
                      }
                      className={lastNameError ? "invalid" : undefined}
                    />
                  </FormField>
                </div>

                {index === 2 && (
                  <button
                    type="button"
                    className="remove-member-btn"
                    onClick={removeFourthMember}
                    aria-label="Usuń czwartego uczestnika"
                    title="Usuń czwartego uczestnika"
                  >
                    <Icon name="trash" size={16} />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {errors.members && <span className="error">{errors.members}</span>}

        {canAddFourthMember && (
          <button
            type="button"
            className="add-member-btn"
            onClick={addFourthMember}
          >
            <Icon name="plus" size={15} />
            <strong>Dodaj czwartego uczestnika</strong>
            <span>opcjonalnie</span>
          </button>
        )}
      </section>

      {serverError && (
        <p className="alert alert-error form-card-alert" role="alert">
          {serverError}
        </p>
      )}

      <div className="form-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={resetForm}
          disabled={loading}
        >
          Anuluj
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Tworzenie drużyny..." : "Utwórz drużynę"}
          {!loading && <Icon name="next" size={16} />}
        </button>
      </div>
    </form>
  );
}

export default CreateTeamForm;
