// The backend sends English messages; the form shows its own Polish ones for the known fields.
const FIELD_MESSAGES = {
  name: "Nieprawidłowa nazwa konkursu.",
  description: "Opis jest za długi.",
  participantCategory: "Wybierz kategorię uczestników.",
  maxTeams: "Nieprawidłowa liczba drużyn.",
  participantNotes: "Uwagi są za długie.",
  startDate: "Nieprawidłowa data rozpoczęcia.",
  endDate: "Zakończenie nie może być przed rozpoczęciem.",
  registrationDeadline: "Rejestracja nie może kończyć się po zakończeniu konkursu.",
};

/**
 * Turns a failed POST /api/events response into messages for the form.
 * Returns { fieldErrors, serverError }: fieldErrors go next to the inputs,
 * serverError is the general message shown above the buttons.
 */
export function parseEventErrors(data, status) {
  const fieldErrors = {};

  if (status === 409) {
    fieldErrors.name = "Konkurs o tej nazwie już istnieje.";
  }

  if (status === 400 && data?.fields && typeof data.fields === "object") {
    for (const key of Object.keys(data.fields)) {
      if (key in FIELD_MESSAGES) fieldErrors[key] = FIELD_MESSAGES[key];
    }
  }

  let serverError;

  if (status === 401) {
    serverError = "Sesja wygasła lub nie jesteś zalogowany. Zaloguj się jako organizator.";
  } else if (status === 403) {
    serverError = "Tylko organizatorzy i administratorzy mogą tworzyć konkursy.";
  } else if (Object.keys(fieldErrors).length > 0) {
    serverError = "Popraw zaznaczone pola.";
  } else {
    serverError =
      status >= 500
        ? "Wystąpił błąd serwera. Spróbuj ponownie później."
        : "Nie udało się utworzyć konkursu. Sprawdź dane formularza.";
  }

  return { fieldErrors, serverError };
}
