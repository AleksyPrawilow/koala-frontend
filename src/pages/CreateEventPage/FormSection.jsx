import Icon from "../../components/Icon/Icon";

/** Numbered form section with an icon, title and short description. */
function FormSection({ number, icon, title, description, children }) {
  return (
    <section className="form-section">
      <div className="section-heading">
        <span className="section-icon">
          <Icon name={icon} size={19} />
        </span>
        <div>
          <span className="section-number">{number}</span>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>

      {children}
    </section>
  );
}

export default FormSection;
