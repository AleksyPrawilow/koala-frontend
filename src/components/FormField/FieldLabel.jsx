/** Label text with a red asterisk for required fields or a grey "opcjonalnie" for optional ones. */
function FieldLabel({ text, required = false }) {
  return (
    <>
      {text} {required ? <em>*</em> : <span className="optional">opcjonalnie</span>}
    </>
  );
}

export default FieldLabel;
