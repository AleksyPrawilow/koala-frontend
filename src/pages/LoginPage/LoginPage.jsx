
import { Link } from "react-router-dom";
import AuthLayout from "../../components/AuthLayout/AuthLayout";
import LoginForm from "./LoginForm";

function LoginPage() {
    return (
        <AuthLayout
            promoTitle={
                <>
                    Połącz logikę
                    <br />z kreatywnością.
                </>
            }
            promoText="Zaloguj się i kontynuuj swoją przygodę z matematyką i informatyką."
        >
            <p className="eyebrow">WITAJ PONOWNIE</p>

            <h1>Logowanie</h1>

            <p className="auth-subtitle">
                Podaj adres e-mail i hasło, aby zalogować się do systemu KOALA.
            </p>

            <LoginForm />

            <p className="auth-footer">
                Nie masz jeszcze konta? <Link to="/register">Zarejestruj się</Link>
            </p>
        </AuthLayout>
    );
}

export default LoginPage;
