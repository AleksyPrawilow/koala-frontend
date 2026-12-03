import { useEffect, useMemo, useState } from "react";
import { getCsrfToken, registerUser } from "../../api/auth";
import { ROLES } from "../../constants/roles";
import { useRoles } from "../../hooks/useRoles";
import { parseRegisterErrors } from "./registerErrors";
import { validateRegisterForm } from "./validation";

const CONNECTION_ERROR = "Nie można połączyć się z serwerem.";

const INITIAL_FORM = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
  roleId: "",
  organizerCode: "",
  accepted: false,
};

function toRegisterRequest(form, selectedRole) {
  return {
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    email: form.email.trim(),
    password: form.password,
    role: {
      id: selectedRole.id,
      name: selectedRole.name,
    },
    organiserCode:
      selectedRole.name === ROLES.ORGANISER ? form.organizerCode : null,
  };
}

/** State and handlers for the registration form. */
export function useRegisterForm() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [csrfToken, setCsrfToken] = useState("");

  const { roles: allRoles, error: rolesError } = useRoles();

  // Admin accounts cannot be self-registered
  const roles = useMemo(
    () => allRoles.filter((role) => role.name !== ROLES.ADMIN),
    [allRoles],
  );

  const selectedRole = roles.find((role) => String(role.id) === form.roleId);
  const isOrganiser = selectedRole?.name === ROLES.ORGANISER;

  useEffect(() => {
    getCsrfToken()
      .then(setCsrfToken)
      .catch((error) => {
        console.error(error);
        setServerError(CONNECTION_ERROR);
      });
  }, []);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setServerError("");
    setSuccess(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    const validationErrors = validateRegisterForm(form, selectedRole);

    setErrors(validationErrors);
    setServerError("");
    setSuccess(false);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      const result = await registerUser(
        toRegisterRequest(form, selectedRole),
        csrfToken,
      );

      if (result.ok) {
        setSuccess(true);

        setForm((previous) => ({
          ...previous,
          password: "",
          confirmPassword: "",
          organizerCode: "",
        }));
      } else {
        const { fieldErrors, serverError: message } = parseRegisterErrors(
          result.data,
          result.status,
          selectedRole,
        );

        setErrors((previous) => ({
          ...previous,
          ...fieldErrors,
        }));
        setServerError(message);
      }
    } catch (error) {
      console.error(error);
      setServerError(CONNECTION_ERROR);
    } finally {
      setLoading(false);
    }
  }

  return {
    form,
    errors,
    serverError,
    success,
    loading,
    roles,
    rolesError,
    isOrganiser,
    handleChange,
    handleSubmit,
  };
}
