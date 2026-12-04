import FormField from "./FormField";

/**
 * A FormField with an <input>. Extra props (type, value, onChange, ...) go to the input.
 * The input gets the "invalid" class (red border) while there is an error.
 */
function TextField({ id, label, error, errorRole, className, ...inputProps }) {
  const inputClassName = [className, error && "invalid"].filter(Boolean).join(" ") || undefined;

  return (
    <FormField id={id} label={label} error={error} errorRole={errorRole}>
      <input id={id} name={id} className={inputClassName} {...inputProps} />
    </FormField>
  );
}

export default TextField;
