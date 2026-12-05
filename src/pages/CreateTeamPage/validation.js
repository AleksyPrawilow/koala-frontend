export const MAX_TEAM_NAME_LENGTH = 50;
export const MAX_MEMBER_NAME_LENGTH = 100;
export const MIN_ADDITIONAL_MEMBERS = 2;
export const MAX_ADDITIONAL_MEMBERS = 3;

/** Client-side checks before submitting POST /api/teams. */
export function validateCreateTeamForm(form) {
  const errors = {};
  const trimmedName = form.name.trim();

  if (!trimmedName) {
    errors.name = "Podaj nazwę drużyny.";
  } else if (trimmedName.length > MAX_TEAM_NAME_LENGTH) {
    errors.name = `Nazwa drużyny może mieć maksymalnie ${MAX_TEAM_NAME_LENGTH} znaków.`;
  }

  if (!form.schoolId) {
    errors.schoolId = "Wybierz szkołę z listy.";
  }

  if (
    form.members.length < MIN_ADDITIONAL_MEMBERS ||
    form.members.length > MAX_ADDITIONAL_MEMBERS
  ) {
    errors.members = "Drużyna musi mieć 2 lub 3 dodatkowych członków oprócz kapitana.";
  }

  form.members.forEach((member, index) => {
    const first = member.firstName.trim();
    const last = member.lastName.trim();

    if (!first) {
      errors[`members.${index}.firstName`] = "Podaj imię.";
    } else if (first.length > MAX_MEMBER_NAME_LENGTH) {
      errors[`members.${index}.firstName`] = `Maksymalnie ${MAX_MEMBER_NAME_LENGTH} znaków.`;
    }

    if (!last) {
      errors[`members.${index}.lastName`] = "Podaj nazwisko.";
    } else if (last.length > MAX_MEMBER_NAME_LENGTH) {
      errors[`members.${index}.lastName`] = `Maksymalnie ${MAX_MEMBER_NAME_LENGTH} znaków.`;
    }
  });

  return errors;
}
