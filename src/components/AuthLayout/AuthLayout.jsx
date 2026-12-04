import { Link } from "react-router-dom";
import Logo from "../Logo/Logo";
import "./AuthLayout.css";

/**
 * Two-column layout for auth screens (register, login, ...):
 * the page content on the left, a green promo panel on the right (hidden on small screens).
 */
function AuthLayout({ children, promoTitle, promoText }) {
  return (
    <div className="auth-page">
      <div className="auth-main">
        <Link to="/" className="auth-logo-link" aria-label="KOALA - strona główna">
          <Logo />
        </Link>

        <main className="auth-content">{children}</main>
      </div>

      <aside className="auth-promo">
        <div className="auth-promo-decor" aria-hidden="true">∑</div>

        <div className="auth-promo-content">
          <h2>{promoTitle}</h2>
          <p>{promoText}</p>
        </div>
      </aside>
    </div>
  );
}

export default AuthLayout;
