import { useEffect, useState } from "react";
import { getCsrfToken } from "../../api/auth";
import { createEvent } from "../../api/events";
import { parseEventErrors } from "./eventErrors";
import { validateEventForm } from "./validation";

const CONNECTION_ERROR = "Nie można połączyć się z serwerem.";

const INITIAL_FORM = {
  name: "",
  description: "",
  participantCategory: "",
  maxTeams: "",
  startDate: "",
  endDate: "",
  registrationDeadline: "",
  participantNotes: "",
};

function toCreateEventRequest(form) {
  return {
    name: form.name.trim(),
    description: form.description.trim() || null,
    participantCategory: form.participantCategory,
    maxTeams: Number(form.maxTeams),
    startDate: form.startDate,
    endDate: form.endDate,
    // datetime-local has no time zone: interpret it in the user's zone and send it as an ISO instant.
    registrationDeadline: new Date(form.registrationDeadline).toISOString(),
    participantNotes: form.participantNotes.trim() || null,
  };
}

/** State and handlers for the "create event" form. */
export function useCreateEventForm() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [createdEvent, setCreatedEvent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [csrfToken, setCsrfToken] = useState("");

  useEffect(() => {
    getCsrfToken()
      .then(setCsrfToken)
      .catch((error) => {
        console.error(error);
        setServerError(CONNECTION_ERROR);
      });
  }, []);

  function setField(name, value) {
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
    setServerError("");
    setCreatedEvent(null);
  }

  function handleChange(event) {
    setField(event.target.name, event.target.value);
  }

  /** "Anuluj": clears the form and all messages. */
  function resetForm() {
    setForm(INITIAL_FORM);
    setErrors({});
    setServerError("");
    setCreatedEvent(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    const validationErrors = validateEventForm(form);

    setErrors(validationErrors);
    setServerError("");
    setCreatedEvent(null);

    if (Object.keys(validationErrors).length > 0) {
      setServerError("Popraw zaznaczone pola.");
      return;
    }

    setLoading(true);

    try {
      const result = await createEvent(toCreateEventRequest(form), csrfToken);

      if (result.ok) {
        setCreatedEvent(result.data);
        setForm(INITIAL_FORM);
      } else {
        const { fieldErrors, serverError: message } = parseEventErrors(result.data, result.status);
        setErrors((previous) => ({ ...previous, ...fieldErrors }));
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
    createdEvent,
    loading,
    setField,
    handleChange,
    handleSubmit,
    resetForm,
  };
}
