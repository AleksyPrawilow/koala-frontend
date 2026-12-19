import { Link } from "react-router-dom";
import Icon from "../Icon/Icon";

function CreationSuccess({ title, description, to, linkLabel }) {
  return (
    <section
      className="creation-success"
      aria-labelledby="creation-success-title"
      role="status"
    >
      <div className="creation-success-icon">
        <Icon name="check" size={30} />
      </div>
      <h2 id="creation-success-title">{title}</h2>
      <p>{description}</p>
      <Link to={to} className="btn btn-primary">
        {linkLabel}
        <Icon name="next" size={16} />
      </Link>
    </section>
  );
}

export default CreationSuccess;
