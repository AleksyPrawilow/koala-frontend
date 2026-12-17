import { useState } from "react";
import FieldLabel from "../../../components/FormField/FieldLabel";
import TextField from "../../../components/FormField/TextField";
import Icon from "../../../components/Icon/Icon";

function AddStageForm({ saving, onAdd }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Podaj nazwę etapu.");
      return;
    }

    const message = await onAdd(name.trim());
    setError(message);
    if (!message) setName("");
  }

  return (
    <form className="add-stage-form" onSubmit={handleSubmit} noValidate>
      <TextField
        id="stageName"
        label={<FieldLabel text="Nazwa nowego etapu" required />}
        placeholder="np. Etap I - eliminacje"
        maxLength={255}
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          setError("");
        }}
        error={error}
        errorRole="alert"
      />
      <button type="submit" className="btn btn-primary" disabled={saving}>
        <Icon name="plus" />
        Dodaj etap
      </button>
    </form>
  );
}

export default AddStageForm;
