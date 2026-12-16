import { Link } from "react-router-dom";
import Logo from "../Logo/Logo";
import AccountMenu from "./AccountMenu";
import "./AppLayout.css";

/** Header + page content + footer for the screens used after logging in (organiser panel, ...). */
function AppLayout({ sectionLabel, children }) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <Link to="/" className="app-logo-link" aria-label="KOALA - strona główna">
            <Logo />
          </Link>

          {sectionLabel && (
            <>
              <div className="app-header-divider" />
              <span className="app-section-label">{sectionLabel}</span>
            </>
          )}

          <AccountMenu />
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
