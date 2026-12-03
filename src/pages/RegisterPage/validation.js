import { ROLES } from "../../constants/roles";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ORGANISER_CODE_PATTERN = /^[A-Za-z0-9]{6}$/;

/** Client-side checks before sending. Returns { fieldName: message } for each invalid field. */
export function validateRegisterForm(form, selectedRole) {
  const errors = {};

  if (!form.firstName.trim()) {
    errors.firstName = "Podaj imię.";
  } else if (form.firstName.length > 100) {
    errors.firstName = "Maksymalnie 100 znaków.";
  }

  if (!form.lastName.trim()) {
    errors.lastName = "Podaj nazwisko.";
  } else if (form.lastName.length > 100) {
    errors.lastName = "Maksymalnie 100 znaków.";
  }

  if (!EMAIL_PATTERN.test(form.email)) {
    errors.email = "Podaj poprawny adres e-mail.";
  }

  if (form.password.length < 8 || form.password.length > 64) {
    errors.password = "Hasło musi mieć od 8 do 64 znaków.";
  }

  if (form.password !== form.confirmPassword) {
    errors.confirmPassword = "Hasła muszą być identyczne.";
  }

  if (!selectedRole) {
    errors.roleId = "Wybierz rolę użytkownika.";
  }

  if (
    selectedRole?.name === ROLES.ORGANISER &&
    !ORGANISER_CODE_PATTERN.test(form.organizerCode)
  ) {
    errors.organizerCode = "Kod musi zawierać dokładnie 6 liter lub cyfr.";
  }

  if (!form.accepted) {
    errors.accepted = "Musisz zaakceptować regulamin.";
  }

  return errors;
}
