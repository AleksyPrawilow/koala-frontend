import { ROLES } from "../../constants/roles";

const KNOWN_FIELDS = [
  "firstName",
  "lastName",
  "email",
  "password",
  "confirmPassword",
  "role",
  "roleId",
  "organiserCode",
  "organizerCode",
];

const DEFAULT_FIELD_ERROR = "Nieprawidłowa wartość.";

// Backend field names -> form field names
function normalizeField(field) {
  if (field === "organiserCode") return "organizerCode";
  if (field === "role") return "roleId";
  return field;
}

/**
 * Turns a failed /api/auth/register response into messages for the form.
 * Returns { fieldErrors, serverError }: fieldErrors go next to the inputs,
 * serverError is the general message (empty when a field error explains it).
 */
export function parseRegisterErrors(data, status, selectedRole) {
  const fieldErrors = {};
  const source = data?.errors ?? data?.fieldErrors;

  // Errors returned as an object: { field: message }
  if (source && typeof source === "object" && !Array.isArray(source)) {
    for (const [key, value] of Object.entries(source)) {
      if (!KNOWN_FIELDS.includes(key)) continue;

      fieldErrors[normalizeField(key)] =
        typeof value === "string"
          ? value
          : Array.isArray(value)
            ? value.join(", ")
            : (value?.message ?? DEFAULT_FIELD_ERROR);
    }
  }

  // Errors returned as an array: [{ field, message }]
  if (Array.isArray(source)) {
    for (const item of source) {
      const key = item?.field ?? item?.property;

      if (!KNOWN_FIELDS.includes(key)) continue;

      fieldErrors[normalizeField(key)] =
        item.message ?? item.defaultMessage ?? DEFAULT_FIELD_ERROR;
    }
  }

  const message = String(data?.message ?? data?.detail ?? "");

  // E-mail already taken
  if (
    /idx_users_email|duplicate key|already exists/i.test(message) &&
    /email/i.test(message)
  ) {
    fieldErrors.email = "Ten adres e-mail jest już zarejestrowany.";
  }

  // Invalid or used organiser code
  if (
    selectedRole?.name === ROLES.ORGANISER &&
    (/the provided code was not found|organiser code|organizer code/i.test(
      message,
    ) ||
      (status === 400 && Number(data?.status) === 403))
  ) {
    fieldErrors.organizerCode =
      "Nieprawidłowy lub wykorzystany kod Organizatora.";
  }

  // Never show technical SQL messages to the user
  for (const key of Object.keys(fieldErrors)) {
    const value = String(fieldErrors[key]);

    if (/SQL|constraint|duplicate key|insert into|stacktrace/i.test(value)) {
      fieldErrors[key] = DEFAULT_FIELD_ERROR;
    }
  }

  let serverError = "";

  if (Object.keys(fieldErrors).length === 0) {
    serverError =
      status >= 500
        ? "Wystąpił błąd serwera. Spróbuj ponownie później."
        : "Nie udało się utworzyć konta. Sprawdź dane formularza.";
  }

  return { fieldErrors, serverError };
}
