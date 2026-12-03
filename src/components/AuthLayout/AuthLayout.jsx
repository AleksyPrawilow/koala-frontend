import Logo from "../Logo/Logo";
import "./AuthLayout.css";

/**
 * Two-column layout for auth screens (register, login, ...):
 * the page content on the left, a green promo panel on the right.
 */
function AuthLayout({ children, promoTitle, promoText }) {
  return (
    <div className="page">
      <div className="left-panel">
        <Logo />

        <main className="form-container">{children}</main>
      </div>

      <aside className="right-panel">
        <div className="decor">∑</div>

        <div className="right-content">
          <h2>{promoTitle}</h2>
          <p>{promoText}</p>
        </div>
      </aside>
    </div>
  );
}

export default AuthLayout;
