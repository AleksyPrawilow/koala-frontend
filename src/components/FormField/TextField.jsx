import FormField from "./FormField";

/** A FormField with an <input>. Extra props (type, value, onChange, ...) go to the input. */
function TextField({ id, label, error, errorRole, ...inputProps }) {
  return (
    <FormField id={id} label={label} error={error} errorRole={errorRole}>
      <input id={id} name={id} {...inputProps} />
    </FormField>
  );
}

export default TextField;
