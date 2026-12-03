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
      <a href="#" className="back-link">
        ← Wróć do logowania
      </a>

      <p className="eyebrow">NOWE KONTO</p>

      <h1>Rejestracja konta</h1>

      <p className="subtitle">
        Podaj swoje dane, aby utworzyć konto w systemie KOALA.
      </p>

      <RegisterForm />

      <p className="login-footer">
        Masz już konto? <a href="#">Zaloguj się</a>
      </p>
    </AuthLayout>
  );
}

export default RegisterPage;
