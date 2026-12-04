/** Grey help text under a field, optionally with a character counter on the right. */
function FieldHint({ children, length, maxLength }) {
  return (
    <div className="field-hint">
      <span>{children}</span>
      {maxLength !== undefined && (
        <span>
          {length}/{maxLength}
        </span>
      )}
    </div>
  );
}

export default FieldHint;
