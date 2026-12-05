import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getCsrfToken } from "../../api/auth";
import { createTeam } from "../../api/teams";
import { DEFAULT_EVENT_ID, PLACEHOLDER_SCHOOLS } from "../../constants/schools";
import { loadSessionUser } from "../../utils/sessionUser";
import { parseTeamErrors } from "./teamErrors";
import { MAX_ADDITIONAL_MEMBERS, validateCreateTeamForm } from "./validation";

const CONNECTION_ERROR = "Nie można połączyć się z serwerem.";

function createInitialForm() {
  return {
    name: "",
    schoolId: "",
    members: [
      { firstName: "", lastName: "" },
      { firstName: "", lastName: "" },
    ],
  };
}

export function useCreateTeamForm() {
  const [searchParams] = useSearchParams();
  const eventId = searchParams.get("eventId") || DEFAULT_EVENT_ID;

  const [form, setForm] = useState(createInitialForm);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [createdTeam, setCreatedTeam] = useState(null);
  const [loading, setLoading] = useState(false);
  const [csrfToken, setCsrfToken] = useState("");

  const captain = useMemo(() => loadSessionUser(), []);

  const selectedSchool = useMemo(
    () => PLACEHOLDER_SCHOOLS.find((school) => school.id === form.schoolId) ?? null,
    [form.schoolId],
  );

  useEffect(() => {
    getCsrfToken()
      .then(setCsrfToken)
      .catch((error) => {
        console.error(error);
        setServerError(CONNECTION_ERROR);
      });
  }, []);

  function handleFieldChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
    setServerError("");
    setCreatedTeam(null);
  }

  function handleMemberChange(index, field, value) {
    setForm((previous) => ({
      ...previous,
      members: previous.members.map((member, currentIndex) =>
        currentIndex === index ? { ...member, [field]: value } : member,
      ),
    }));
    setErrors((previous) => ({
      ...previous,
      members: "",
      [`members.${index}.${field}`]: "",
    }));
    setServerError("");
    setCreatedTeam(null);
  }

  function addFourthMember() {
    if (form.members.length >= MAX_ADDITIONAL_MEMBERS) return;
    setForm((previous) => ({
      ...previous,
      members: [...previous.members, { firstName: "", lastName: "" }],
    }));
    setServerError("");
  }

  function removeFourthMember() {
    if (form.members.length <= 2) return;
    setForm((previous) => ({
      ...previous,
      members: previous.members.slice(0, 2),
    }));
    setErrors((previous) => {
      const next = { ...previous };
      delete next["members.2.firstName"];
      delete next["members.2.lastName"];
      return next;
    });
  }

  function resetForm() {
    setForm(createInitialForm());
    setErrors({});
    setServerError("");
    setCreatedTeam(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;

    const validationErrors = validateCreateTeamForm(form);
    setErrors(validationErrors);
    setServerError("");
    setCreatedTeam(null);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      const token = csrfToken || (await getCsrfToken());
      if (!csrfToken) setCsrfToken(token);

      const requestBody = {
        eventId,
        schoolId: form.schoolId,
        name: form.name.trim(),
        members: form.members.map((member) => ({
          firstName: member.firstName.trim(),
          lastName: member.lastName.trim(),
        })),
      };

      const result = await createTeam(requestBody, token);

      if (result.ok) {
        setCreatedTeam(result.data);
        setForm(createInitialForm());
      } else {
        const { fieldErrors, serverError: message } = parseTeamErrors(
          result.data,
          result.status,
        );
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
    createdTeam,
    loading,
    captain,
    selectedSchool,
    schools: PLACEHOLDER_SCHOOLS,
    totalMembersCount: form.members.length + 1,
    canAddFourthMember: form.members.length < MAX_ADDITIONAL_MEMBERS,
    handleFieldChange,
    handleMemberChange,
    addFourthMember,
    removeFourthMember,
    resetForm,
    handleSubmit,
  };
}
