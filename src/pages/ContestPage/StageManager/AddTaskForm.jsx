import { useState } from "react";
import FieldHint from "../../../components/FormField/FieldHint";
import FieldLabel from "../../../components/FormField/FieldLabel";
import FormField from "../../../components/FormField/FormField";
import TextField from "../../../components/FormField/TextField";

const INITIAL_TASK = { title: "", description: "", autoCheck: false, expectedAnswer: "" };

function createInitialTask(initialTask) {
  if (!initialTask) {
    return INITIAL_TASK;
  }

  return {
    title: initialTask.title ?? "",
    description: initialTask.description ?? "",
    autoCheck: Boolean(initialTask.autoCheck),
    expectedAnswer: initialTask.expectedAnswer ?? "",
  };
}

function validate(task) {
  const errors = {};
  if (!task.title.trim()) errors.title = "Podaj tytuł zadania.";
  if (!task.description.trim()) errors.description = "Podaj treść zadania.";
  if (task.autoCheck && !task.expectedAnswer.trim()) {
    errors.expectedAnswer = "Podaj poprawną odpowiedź.";
  }
  return errors;
}

function AddTaskForm({
  stageId,
  initialTask = null,
  heading = "Nowe zadanie",
  submitLabel = "Zapisz zadanie",
  saving,
  onAdd,
  onSave,
  onClose,
}) {
  const [task, setTask] = useState(() => createInitialTask(initialTask));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const fieldId = (name) => `${name}-${initialTask?.id ?? stageId}`;

  function setField(name, value) {
    setTask((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validate(task);
    setErrors(validationErrors);
    setServerError("");
    if (Object.keys(validationErrors).length > 0) return;

    const payload = {
      title: task.title.trim(),
      description: task.description.trim(),
      autoCheck: task.autoCheck,
      expectedAnswer: task.autoCheck ? task.expectedAnswer.trim() : null,
    };
    const message = onSave ? await onSave(payload) : await onAdd(stageId, payload);

    if (message) setServerError(message);
    else onClose();
  }

  return (
    <form className="add-task-form" onSubmit={handleSubmit} noValidate>
      <h4>{heading}</h4>

      <TextField
        id={fieldId("title")}
        label={<FieldLabel text="Tytuł" required />}
        maxLength={255}
        autoFocus
        value={task.title}
        onChange={(event) => setField("title", event.target.value)}
        error={errors.title}
      />

      <FormField
        id={fieldId("description")}
        label={<FieldLabel text="Treść zadania" required />}
        error={errors.description}
      >
        <textarea
          id={fieldId("description")}
          rows={5}
          className={errors.description ? "invalid" : undefined}
          value={task.description}
          onChange={(event) => setField("description", event.target.value)}
        />
        <FieldHint>Możesz używać Markdown oraz wzorów LaTeX, np. $x^2 + 1$.</FieldHint>
      </FormField>

      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={task.autoCheck}
          onChange={(event) => setField("autoCheck", event.target.checked)}
        />
        Sprawdzaj odpowiedź automatycznie
      </label>

      {task.autoCheck && (
        <TextField
          id={fieldId("expectedAnswer")}
          label={<FieldLabel text="Poprawna odpowiedź" required />}
          value={task.expectedAnswer}
          onChange={(event) => setField("expectedAnswer", event.target.value)}
          error={errors.expectedAnswer}
        />
      )}

      {serverError && (
        <p className="alert alert-error" role="alert">
          {serverError}
        </p>
      )}

      <div className="add-task-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Anuluj
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Zapisywanie..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default AddTaskForm;
