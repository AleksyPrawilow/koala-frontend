import FormField from "../../components/FormField/FormField";
import TextField from "../../components/FormField/TextField";
import { getRoleLabel } from "../../constants/roles";
import { useRegisterForm } from "./useRegisterForm";

function RegisterForm() {
  const {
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
  } = useRegisterForm();

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-row">
        <TextField
          id="firstName"
          label="Imię"
          value={form.firstName}
          onChange={handleChange}
          error={errors.firstName}
        />

        <TextField
          id="lastName"
          label="Nazwisko"
          value={form.lastName}
          onChange={handleChange}
          error={errors.lastName}
        />
      </div>

      <TextField
        id="email"
        label="Adres e-mail"
        type="email"
        placeholder="twoj@email.pl"
        value={form.email}
        onChange={handleChange}
        error={errors.email}
        errorRole="alert"
      />

      <div className="form-row">
        <TextField
          id="password"
          label="Hasło"
          type="password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        <TextField
          id="confirmPassword"
          label="Potwierdź hasło"
          type="password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />
      </div>

      <p className="form-hint">Hasło powinno zawierać od 8 do 64 znaków.</p>

      <FormField id="roleId" label="Rola użytkownika" error={errors.roleId}>
        <select
          id="roleId"
          name="roleId"
          className={errors.roleId ? "invalid" : undefined}
          value={form.roleId}
          onChange={handleChange}
        >
          <option value="">Wybierz rolę</option>

          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {getRoleLabel(role.name)}
            </option>
          ))}
        </select>

        {rolesError && <span className="field-error">{rolesError}</span>}
      </FormField>

      {isOrganiser && (
        <TextField
          id="organizerCode"
          label="Kod Organizatora"
          placeholder="Np. AB12CD"
          value={form.organizerCode}
          onChange={handleChange}
          error={errors.organizerCode}
          errorRole="alert"
        />
      )}

      <label className="checkbox-label">
        <input
          type="checkbox"
          name="accepted"
          checked={form.accepted}
          onChange={handleChange}
        />

        <span>Akceptuję regulamin konkursu i politykę prywatności.</span>
      </label>

      {errors.accepted && <span className="field-error">{errors.accepted}</span>}

      <button
        type="submit"
        className="btn btn-primary btn-block"
        disabled={loading || roles.length === 0}
      >
        {loading ? "Trwa rejestracja..." : "Utwórz konto →"}
      </button>

      {serverError && (
        <p className="alert alert-error" role="alert">
          {serverError}
        </p>
      )}

      {success && (
        <p className="alert alert-success" role="status">
          Konto zostało pomyślnie utworzone!
        </p>
      )}
    </form>
  );
}

export default RegisterForm;
