/**
 * Label + control + validation message.
 * Pass the control (input, select, ...) as children.
 * Set errorRole="alert" to have screen readers announce the error.
 */
function FormField({ id, label, error, errorRole, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>

      {children}

      {error && (
        <span className="field-error" role={errorRole}>
          {error}
        </span>
      )}
    </div>
  );
}

export default FormField;
