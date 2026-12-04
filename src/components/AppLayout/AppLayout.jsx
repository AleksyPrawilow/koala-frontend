import { Link } from "react-router-dom";
import "./AppLayout.css";

/** Header + page content + footer for the screens used after logging in (organiser panel, ...). */
function AppLayout({ sectionLabel, children }) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <Link to="/" className="app-logo" aria-label="KOALA - strona główna">
            <span className="app-logo-mark" aria-hidden="true">
              <i className="app-logo-ear left" />
              <i className="app-logo-ear right" />
              <span className="app-logo-face">
                <i className="app-logo-eye left" />
                <i className="app-logo-eye right" />
                <i className="app-logo-nose" />
              </span>
            </span>
            <span className="app-logo-copy">
              <strong>KOALA</strong>
              <small>Konkurs matematyczno-informatyczny</small>
            </span>
          </Link>

          {sectionLabel && (
            <>
              <div className="app-header-divider" />
              <span className="app-section-label">{sectionLabel}</span>
            </>
          )}
        </div>
      </header>

      <main className="app-main">{children}</main>

      <footer className="app-footer">
        <span>KOALA — {sectionLabel ?? "konkurs matematyczno-informatyczny"}</span>
        <span>Pomoc · Regulamin · Polityka prywatności</span>
      </footer>
    </div>
  );
}

export default AppLayout;
