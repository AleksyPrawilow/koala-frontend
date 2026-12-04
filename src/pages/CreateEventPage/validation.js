import { LIMITS } from "./limits";

/**
 * Client-side checks before sending, mirroring the backend rules.
 * Returns { fieldName: message } for each invalid field.
 */
export function validateEventForm(form) {
  const errors = {};

  if (!form.name.trim()) {
    errors.name = "Podaj nazwę konkursu.";
  } else if (form.name.trim().length > LIMITS.name) {
    errors.name = `Maksymalnie ${LIMITS.name} znaków.`;
  }

  if (!form.participantCategory) {
    errors.participantCategory = "Wybierz kategorię uczestników.";
  }

  const maxTeams = Number(form.maxTeams);
  if (form.maxTeams === "") {
    errors.maxTeams = "Podaj maksymalną liczbę drużyn.";
  } else if (!Number.isInteger(maxTeams) || maxTeams < 1) {
    errors.maxTeams = "Liczba drużyn musi być liczbą całkowitą, co najmniej 1.";
  } else if (maxTeams > LIMITS.maxTeams) {
    errors.maxTeams = `Maksymalnie ${LIMITS.maxTeams} drużyn.`;
  }

  if (!form.startDate) {
    errors.startDate = "Podaj datę rozpoczęcia.";
  }

  if (!form.endDate) {
    errors.endDate = "Podaj datę zakończenia.";
  } else if (form.startDate && form.endDate < form.startDate) {
    errors.endDate = "Zakończenie nie może być przed rozpoczęciem.";
  }

  // The deadline may fall after the start date: registration stays open during the first stage.
  if (!form.registrationDeadline) {
    errors.registrationDeadline = "Podaj koniec rejestracji.";
  } else if (form.endDate && form.registrationDeadline.slice(0, 10) > form.endDate) {
    errors.registrationDeadline = "Rejestracja nie może kończyć się po zakończeniu konkursu.";
  }

  return errors;
}
