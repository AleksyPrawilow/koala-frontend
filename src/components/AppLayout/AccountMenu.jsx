import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ROLES, getRoleLabel } from "../../constants/roles";
import {
  clearSessionUser,
  getUserInitials,
  loadSessionUser,
} from "../../utils/sessionUser";
import Icon from "../Icon/Icon";

const ACCOUNT_MENU_ITEMS = {
  [ROLES.ORGANISER]: [
    { to: "/organiser", label: "Panel organizatora", icon: "grid" },
  ],
  [ROLES.ADMIN]: [
    { to: "/organiser", label: "Panel organizatora", icon: "grid" },
  ],
  [ROLES.USER]: [],
  [ROLES.GUARDIAN]: [],
};

/** Account pill and role-aware dropdown menu shown in the app header. */
function AccountMenu() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const user = loadSessionUser();

  useEffect(() => {
    if (!open) return undefined;

    function handleMouseDown(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (!user) {
    return null;
  }

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email || "Użytkownik";
  const roleLabel = getRoleLabel(user.role);
  const initials = getUserInitials(user);
  const items = ACCOUNT_MENU_ITEMS[user.role] ?? [];

  function handleLogout() {
    setOpen(false);
    clearSessionUser();
    navigate("/login", { replace: true });
  }

  return (
    <div className="account-menu" ref={containerRef}>
      <button
        type="button"
        className={`account-trigger ${open ? "is-open" : ""}`}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((previous) => !previous)}
      >
        <span className="account-avatar" aria-hidden="true">
          {initials}
        </span>
        <span className="account-meta">
          <strong>{fullName}</strong>
          <small>{roleLabel}</small>
        </span>
        <span className="account-chevron" aria-hidden="true">
          <Icon name="chevronDown" size={16} />
        </span>
      </button>

      {open && (
        <div className="account-dropdown" role="menu">
          <div className="account-dropdown-header">
            <strong>{fullName}</strong>
            <span>{roleLabel}</span>
          </div>

          {items.length > 0 && (
            <>
              <div className="account-dropdown-divider" />
              <div className="account-dropdown-group">
                {items.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="account-dropdown-item"
                    role="menuitem"
                    onClick={() => setOpen(false)}
                  >
                    <Icon name={item.icon} size={16} />
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            </>
          )}

          <div className="account-dropdown-divider" />

          <button
            type="button"
            className="account-dropdown-logout"
            role="menuitem"
            onClick={handleLogout}
          >
            <Icon name="logout" size={16} />
            <span>Wyloguj się</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default AccountMenu;
