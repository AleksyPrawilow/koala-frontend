import { Link, Navigate, useParams } from "react-router-dom";
import AppLayout from "../../components/AppLayout/AppLayout";
import Icon from "../../components/Icon/Icon";
import { ROLES } from "../../constants/roles";
import { loadSessionUser } from "../../utils/sessionUser";

/** Temporary view for /events/:id until KOALA-70 (event details page) is merged. */
export function EventPlaceholderPage() {
  const { id } = useParams();
  const user = loadSessionUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AppLayout sectionLabel="Strona konkursu">
      <div style={{ maxWidth: 680 }}>
        <Link
          to="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            marginBottom: 16,
            textDecoration: "none",
            fontWeight: "bold",
          }}
        >
          <Icon name="back" size={16} /> Wróć na stronę główną
        </Link>

        <div
          style={{
            padding: 28,
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--color-border-light)",
            background: "var(--color-surface)",
          }}
        >
          <span className="eyebrow">KOALA-70</span>
          <h1 style={{ fontSize: 28, marginTop: 8 }}>Strona konkursu w przygotowaniu</h1>
          <p style={{ color: "var(--color-muted)", marginBottom: 20, lineHeight: 1.5 }}>
            Docelowy widok szczegółów konkursu (ID: <code>{id}</code>) powstaje w osobnym
            zadaniu (KOALA-70).
          </p>

          {user.role === ROLES.USER && (
            <Link
              to={`/events/${encodeURIComponent(id)}/teams/new`}
              className="btn btn-primary"
              style={{ textDecoration: "none" }}
            >
              Zgłoś drużynę do konkursu
            </Link>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

/** Temporary view for /organiser until KOALA-69 (organiser panel) is merged. */
export function OrganiserPlaceholderPage() {
  const user = loadSessionUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AppLayout sectionLabel="Panel organizatora">
      <div style={{ maxWidth: 680 }}>
        <Link
          to="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            marginBottom: 16,
            textDecoration: "none",
            fontWeight: "bold",
          }}
        >
          <Icon name="back" size={16} /> Wróć na stronę główną
        </Link>

        <div
          style={{
            padding: 28,
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--color-border-light)",
            background: "var(--color-surface)",
          }}
        >
          <span className="eyebrow">KOALA-69</span>
          <h1 style={{ fontSize: 28, marginTop: 8 }}>Panel organizatora w przygotowaniu</h1>
          <p style={{ color: "var(--color-muted)", marginBottom: 20, lineHeight: 1.5 }}>
            Pełny panel organizatora powstaje w osobnym zadaniu (KOALA-69). Poniżej możesz
            przejść do gotowych formularzy:
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Link
              to="/events/new"
              className="btn btn-primary"
              style={{ textDecoration: "none" }}
            >
              Utwórz konkurs
            </Link>
            <Link
              to="/content/new"
              className="btn btn-ghost"
              style={{
                textDecoration: "none",
                borderColor: "var(--color-border)",
              }}
            >
              Dodaj aktualność
            </Link>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
