
import { Link } from "react-router-dom";
import AuthLayout from "../../components/AuthLayout/AuthLayout";
import RegisterForm from "./RegisterForm";

function RegisterPage() {
  return (
      <AuthLayout
          promoTitle={
            <>
              Połącz logikę
              <br />z kreatywnością.
            </>
          }
          promoText="Załóż konto i przygotuj się do wyzwań na styku matematyki i informatyki."
      >
        <Link to="/login" className="auth-back-link">
          ← Wróć do logowania
        </Link>

        <p className="eyebrow">NOWE KONTO</p>

        <h1>Rejestracja konta</h1>

        <p className="auth-subtitle">
          Podaj swoje dane, aby utworzyć konto w systemie KOALA.
        </p>

        <RegisterForm />

        <p className="auth-footer">
          Masz już konto? <Link to="/login">Zaloguj się</Link>
        </p>
      </AuthLayout>
  );
}

export default RegisterPage;
