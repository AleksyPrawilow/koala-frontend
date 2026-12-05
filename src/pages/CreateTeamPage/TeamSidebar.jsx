import Icon from "../../components/Icon/Icon";

function TeamSidebar() {
  return (
    <aside className="side-column">
      <div className="koala-card">
        <div className="koala-art" aria-hidden="true">
          <span className="orbit one" />
          <span className="orbit two" />
          <span className="koala">
            <i className="ear left" />
            <i className="ear right" />
            <b>
              ••<small />
            </b>
          </span>
          <span className="math m1">π</span>
          <span className="math m2">∑</span>
          <span className="math m3">01</span>
        </div>

        <span className="side-kicker">
          <Icon name="sparkles" size={14} /> ZAPISY NA KOALĘ
        </span>
        <h3>Gotowi na wyzwanie?</h3>
        <p>
          Po utworzeniu drużyny zaproś opiekuna, który potwierdzi Wasze zgłoszenie.
        </p>

        <div className="sidebar-divider" />

        <ul className="sidebar-rules">
          <li>
            <span className="rule-icon">
              <Icon name="users" size={16} />
            </span>
            <div>
              <strong>3 lub 4 uczniów</strong>
              <small>Wszyscy z tej samej szkoły</small>
            </div>
          </li>
          <li>
            <span className="rule-icon">
              <Icon name="shield" size={16} />
            </span>
            <div>
              <strong>Opiekun drużyny</strong>
              <small>Wymagany zgodnie z regulaminem</small>
            </div>
          </li>
        </ul>
      </div>
    </aside>
  );
}

export default TeamSidebar;
