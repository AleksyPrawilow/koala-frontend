import { PARTICIPANT_CATEGORIES } from "../../constants/participantCategories";

/** Two radio-like cards for choosing the participant category. */
function CategoryPicker({ value, onChange, invalid }) {
  return (
    <div className="category-options" role="radiogroup" aria-label="Kategoria uczestników">
      {PARTICIPANT_CATEGORIES.map((category) => {
        const selected = value === category.value;

        return (
          <button
            key={category.value}
            type="button"
            role="radio"
            aria-checked={selected}
            className={`category-option${selected ? " selected" : ""}${invalid ? " invalid" : ""}`}
            onClick={() => onChange(category.value)}
          >
            <span className="radio">
              <i />
            </span>
            <span>
              <strong>{category.label}</strong>
              <small>{category.description}</small>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default CategoryPicker;
