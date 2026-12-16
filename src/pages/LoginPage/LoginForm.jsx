
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import TextField from "../../components/FormField/TextField";
import { getCsrfToken, loginUser } from "../../api/auth";
import { saveSessionUser } from "../../utils/sessionUser";

function LoginForm() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState("");
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();

        const newErrors = {};

        if (!email.trim()) {
            newErrors.email = "Podaj adres e-mail.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            newErrors.email = "Podaj poprawny adres e-mail.";
        }

        if (!password) {
            newErrors.password = "Podaj hasło.";
        }

        setErrors(newErrors);
        setServerError("");
        setSuccess(false);

        if (Object.keys(newErrors).length > 0) {
            return;
        }

        setLoading(true);

        try {
            // Pobieramy token zabezpieczający CSRF.
            const csrfToken = await getCsrfToken();

            // Wysyłamy e-mail i hasło do backendu.
            const result = await loginUser(
                { email: email.trim(), password },
                csrfToken
            );

            if (result.ok) {
                saveSessionUser(result.data);
                setSuccess(true);
                setPassword("");
                navigate("/", { replace: true });
            } else if (result.status === 401) {
                setServerError("Nieprawidłowy e-mail lub hasło.");
            } else if (result.status === 403) {
                setServerError("Błąd zabezpieczenia CSRF. Spróbuj ponownie.");
            } else {
                setServerError("Nie udało się zalogować. Spróbuj ponownie.");
            }
        } catch (error) {
            console.error(error);
            setServerError("Nie można połączyć się z serwerem.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} noValidate>
            <TextField
                id="email"
                label="Adres e-mail"
                type="email"
                placeholder="twoj@email.pl"
                value={email}
                onChange={(event) => {
                    setEmail(event.target.value);
                    setErrors((previous) => ({ ...previous, email: "" }));
                    setServerError("");
                }}
                error={errors.email}
            />

            <TextField
                id="password"
                label="Hasło"
                type="password"
                value={password}
                onChange={(event) => {
                    setPassword(event.target.value);
                    setErrors((previous) => ({ ...previous, password: "" }));
                    setServerError("");
                }}
                error={errors.password}
            />

            <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={loading}
            >
                {loading ? "Trwa logowanie..." : "Zaloguj się →"}
            </button>

            {serverError && (
                <p className="alert alert-error" role="alert">
                    {serverError}
                </p>
            )}

            {success && (
                <p className="alert alert-success" role="status">
                    Logowanie zakończone pomyślnie!
                </p>
            )}
        </form>
    );
}

export default LoginForm;
