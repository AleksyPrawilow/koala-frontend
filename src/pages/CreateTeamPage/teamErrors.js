const FIELD_MESSAGES = {
  name: "Nieprawidłowa nazwa drużyny (maksymalnie 50 znaków).",
  schoolId: "Wybierz poprawną szkołę.",
  eventId: "Nieprawidłowy identyfikator konkursu.",
  members: "Drużyna musi liczyć 3 lub 4 osoby (kapitan oraz 2 lub 3 członków).",
};

/**
 * Turns a failed POST /api/teams response into field-level and general Polish messages.
 */
export function parseTeamErrors(data, status) {
  const fieldErrors = {};
  const backendMessage = String(data?.message ?? "");

  if (status === 400 && data?.fields && typeof data.fields === "object") {
    for (const [key, value] of Object.entries(data.fields)) {
      if (key in FIELD_MESSAGES) {
        fieldErrors[key] = FIELD_MESSAGES[key];
      } else {
        // Spring reports nested list fields as e.g. members[0].firstName
        const match = /^members\[(\d+)\]\.(firstName|lastName)$/.exec(key);
        if (match) {
          const [, index, prop] = match;
          fieldErrors[`members.${index}.${prop}`] =
            prop === "firstName" ? "Podaj poprawne imię." : "Podaj poprawne nazwisko.";
        } else if (typeof value === "string") {
          fieldErrors[key] = value;
        }
      }
    }
  }

  let serverError;

  if (status === 401) {
    serverError = "Sesja wygasła lub nie jesteś zalogowany. Zaloguj się jako uczeń.";
  } else if (status === 403) {
    serverError = "Tylko zalogowani uczniowie mogą tworzyć drużyny (lub wygasł token CSRF).";
  } else if (status === 404) {
    serverError = "Nie znaleziono wybranego konkursu. Sprawdź, czy edycja jest dostępna.";
  } else if (status === 409) {
    if (/already a captain/i.test(backendMessage)) {
      serverError = "Jesteś już kapitanem innej drużyny w tym konkursie.";
    } else if (/maximum number of teams/i.test(backendMessage)) {
      serverError = "Osiągnięto maksymalny limit drużyn w tym konkursie.";
    } else {
      fieldErrors.name = "Drużyna o tej nazwie już istnieje w tym konkursie.";
      serverError = "Wybierz inną nazwę drużyny.";
    }
  } else if (status === 400 && /published/i.test(backendMessage)) {
    serverError = "Zapisy na ten konkurs nie są jeszcze otwarte.";
  } else if (status === 400 && /deadline/i.test(backendMessage)) {
    serverError = "Termin zgłoszeń do tego konkursu już minął.";
  } else if (Object.keys(fieldErrors).length > 0) {
    serverError = "Popraw zaznaczone pola w formularzu.";
  } else {
    serverError =
      status >= 500
        ? "Wystąpił błąd serwera. Spróbuj ponownie później."
        : "Nie udało się utworzyć drużyny. Sprawdź dane formularza.";
  }

  return { fieldErrors, serverError };
}
