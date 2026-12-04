import { useState } from "react";
import { Link } from "react-router-dom";
import { createEvent } from "../../api/events";
import "./CreateContestPage.css";

// KOALA-59: formularz tworzenia konkursu połączony z API KOALA-60.

const INITIAL_FORM = {
    name: "",
    description: "",
    participantCategory: "PRIMARY",
    maxTeams: "",
    startDate: "",
    endDate: "",
    registrationDeadline: "",
    participantNotes: "",
};

const CATEGORY_NAMES = {
    PRIMARY: "Szkoły podstawowe (klasy 6–8)",
    SECONDARY: "Szkoły ponadpodstawowe",
};

function formatDate(value) {
    if (!value) return "Nie podano";
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return new Intl.DateTimeFormat("pl-PL", {
        dateStyle: "medium",
        timeZone: "UTC",
    }).format(date);
}

function formatDateTime(value) {
    if (!value) return "Nie podano";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("pl-PL", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(date);
}

function isValidDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day;
}

function isValidDateTime(value) {
    return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) &&
        !Number.isNaN(new Date(value).getTime());
}

// Walidacja formularza na podstawie CreateEventDto z KOALA-60.
function validate(form) {
    const errors = {};
    const name = form.name.trim();

    if (!name) errors.name = "Wpisz nazwę konkursu.";
    else if (name.length > 255) errors.name = "Nazwa może mieć maksymalnie 255 znaków.";

    if (form.description.trim().length > 5000) {
        errors.description = "Opis może mieć maksymalnie 5000 znaków.";
    }
    if (!CATEGORY_NAMES[form.participantCategory]) {
        errors.participantCategory = "Wybierz kategorię uczestników.";
    }

    if (form.maxTeams.trim() === "") {
        errors.maxTeams = "Podaj maksymalną liczbę drużyn.";
    } else {
        const count = Number(form.maxTeams);
        if (!Number.isInteger(count) || count < 1 || count > 10000) {
            errors.maxTeams = "Podaj liczbę całkowitą od 1 do 10000.";
        }
    }

    if (!form.startDate) errors.startDate = "Podaj datę rozpoczęcia konkursu.";
    else if (!isValidDate(form.startDate)) errors.startDate = "Podaj prawidłową datę.";

    if (!form.endDate) errors.endDate = "Podaj datę zakończenia konkursu.";
    else if (!isValidDate(form.endDate)) errors.endDate = "Podaj prawidłową datę.";

    if (!errors.startDate && !errors.endDate && form.endDate < form.startDate) {
        errors.endDate = "Konkurs nie może zakończyć się przed rozpoczęciem.";
    }

    if (!form.registrationDeadline) {
        errors.registrationDeadline = "Podaj termin zakończenia rejestracji.";
    } else if (!isValidDateTime(form.registrationDeadline)) {
        errors.registrationDeadline = "Podaj prawidłową datę i godzinę.";
    } else if (!errors.endDate && form.registrationDeadline.slice(0, 10) > form.endDate) {
        errors.registrationDeadline = "Rejestracja nie może zakończyć się po ostatnim dniu konkursu.";
    }

    if (form.participantNotes.trim().length > 5000) {
        errors.participantNotes = "Uwagi mogą mieć maksymalnie 5000 znaków.";
    }
    return errors;
}

// Dołączamy offset strefy czasowej (np. +01:00), wymagany przez OffsetDateTime.
function withLocalOffset(value) {
    const date = new Date(value);
    const minutes = -date.getTimezoneOffset();
    const sign = minutes >= 0 ? "+" : "-";
    const hoursPart = String(Math.floor(Math.abs(minutes) / 60)).padStart(2, "0");
    const minutesPart = String(Math.abs(minutes) % 60).padStart(2, "0");
    return `${value}:00${sign}${hoursPart}:${minutesPart}`;
}

// JSON zgodny z endpointem POST /api/events.
function toCreateEventRequest(form) {
    return {
        name: form.name.trim(),
        description: form.description.trim() || null,
        participantCategory: form.participantCategory,
        maxTeams: Number(form.maxTeams),
        participantNotes: form.participantNotes.trim() || null,
        startDate: form.startDate,
        endDate: form.endDate,
        // Format OffsetDateTime, np. 2026-12-11T18:00:00+01:00.
        registrationDeadline: withLocalOffset(form.registrationDeadline),
    };
}

function Field({ id, label, error, hint, children }) {
    return (
        <div className="contest-field">
            <label htmlFor={id}>{label}</label>
            {children}
            {hint && <p className="contest-field-hint">{hint}</p>}
            {error && <p className="contest-field-error" id={`${id}-error`} role="alert">{error}</p>}
        </div>
    );
}

function SummaryItem({ label, children }) {
    return (
        <div className="contest-summary-item">
            <dt>{label}</dt>
            <dd>{children || "Nie podano"}</dd>
        </div>
    );
}

function CreateContestPage() {
    const [form, setForm] = useState({ ...INITIAL_FORM });
    const [errors, setErrors] = useState({});
    const [screen, setScreen] = useState("form");
    const [saveError, setSaveError] = useState("");
    const [saving, setSaving] = useState(false);
    const [createdEvent, setCreatedEvent] = useState(null);

    function handleChange(event) {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
        setErrors((current) => ({ ...current, [name]: undefined }));
    }

    function resetForm() {
        setForm({ ...INITIAL_FORM });
        setErrors({});
        setSaveError("");
        setCreatedEvent(null);
        setScreen("form");
    }

    function fillExample() {
        const atDays = (days) => {
            const date = new Date();
            date.setDate(date.getDate() + days);
            const y = date.getFullYear();
            const m = String(date.getMonth() + 1).padStart(2, "0");
            const d = String(date.getDate()).padStart(2, "0");
            return `${y}-${m}-${d}`;
        };
        setForm({
            name: "KOALA — Algorytmy i Logika",
            description: "Drużynowy konkurs matematyczno-informatyczny.",
            participantCategory: "SECONDARY",
            maxTeams: "120",
            startDate: atDays(28),
            endDate: atDays(29),
            registrationDeadline: `${atDays(21)}T18:00`,
            participantNotes: "Powodzenia wszystkim drużynom!",
        });
        setErrors({});
        setSaveError("");
    }

    function showPreview(event) {
        event?.preventDefault();
        const nextErrors = validate(form);
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) {
            // Pozostajemy przy formularzu i pokazujemy błędy pod polami.
            return;
        }
        setSaveError("");
        setScreen("preview");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function confirmCreate() {
        if (saving) return;

        // Ponownie sprawdzamy formularz, zanim dane trafią do API.
        const nextErrors = validate(form);
        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            setSaveError("Popraw zaznaczone pola i spróbuj ponownie.");
            setScreen("form");
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }

        setSaving(true);
        setSaveError("");
        try {
            const result = await createEvent(toCreateEventRequest(form));
            if (result.ok) {
                setCreatedEvent(result.data);
                setScreen("success");
                window.scrollTo({ top: 0, behavior: "smooth" });
                return;
            }

            if (result.status === 400) {
                const fields = result.data?.fields;
                if (fields && typeof fields === "object" && !Array.isArray(fields)) {
                    const fieldErrors = {};
                    for (const [field, message] of Object.entries(fields)) {
                        if (Object.hasOwn(INITIAL_FORM, field)) {
                            fieldErrors[field] = Array.isArray(message)
                                ? message.join(" ")
                                : String(message);
                        }
                    }
                    if (Object.keys(fieldErrors).length > 0) {
                        setErrors(fieldErrors);
                        setSaveError("Backend odrzucił dane. Popraw pola oznaczone błędami.");
                        setScreen("form");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                        return;
                    }
                }
                setSaveError("Backend odrzucił dane konkursu (400). Sprawdź daty i wymagane pola.");
            } else if (result.status === 401) {
                setSaveError("Musisz się zalogować, zanim utworzysz konkurs (401). Wróć do logowania.");
            } else if (result.status === 403) {
                setSaveError("Brak uprawnień (403). Konkurs mogą tworzyć tylko ORGANISER i ADMIN.");
            } else if (result.status === 409) {
                setErrors({ name: "Konkurs o tej nazwie już istnieje." });
                setSaveError("Konkurs o tej nazwie już istnieje (409). Zmień nazwę.");
                setScreen("form");
                window.scrollTo({ top: 0, behavior: "smooth" });
            } else {
                setSaveError(`Nie udało się utworzyć konkursu (HTTP ${result.status}).`);
            }
        } catch {
            setSaveError("Nie udało się połączyć z backendem. Sprawdź, czy serwer działa na porcie 8080.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="contest-app">
            <header className="contest-topbar">
                <div className="contest-brand">
                    <span className="contest-brand-mark" aria-hidden="true">🐨</span>
                    <span>
            <strong>KOALA</strong>
            <small>Konkurs Matematyczno-Informatyczny</small>
          </span>
                </div>
                <span className="contest-topbar-context">Panel organizatora</span>
            </header>

            <main className="contest-container">
                <div className="contest-heading">
                    <Link className="contest-back" to="/login">← Wróć do logowania</Link>
                    <div className="contest-heading-row">
                        <div>
                            <p className="contest-eyebrow">NOWY KONKURS</p>
                            <h1>{screen === "form" ? "Utwórz konkurs" : screen === "preview" ? "Podgląd konkursu" : "Konkurs został utworzony"}</h1>
                            <p className="contest-subtitle">
                                {screen === "form"
                                    ? "Wprowadź informacje potrzebne do uruchomienia nowego konkursu KOALA."
                                    : screen === "preview"
                                        ? "Sprawdź dane przed potwierdzeniem utworzenia konkursu."
                                        : "Konkurs został zapisany na serwerze jako wersja robocza (DRAFT)."}
                            </p>
                        </div>
                        <span className="contest-demo-badge">Połączono z API</span>
                    </div>
                </div>

                {screen === "form" && (
                    <div className="contest-grid">
                        <form className="contest-form" onSubmit={showPreview} noValidate>
                            <section className="contest-card" aria-labelledby="basic-heading">
                                <div className="contest-card-heading">
                                    <span className="contest-card-icon" aria-hidden="true">✦</span>
                                    <div>
                                        <h2 id="basic-heading">Informacje podstawowe</h2>
                                        <p>Określ nazwę, odbiorców i najważniejsze założenia konkursu.</p>
                                    </div>
                                    <span className="contest-card-number">01</span>
                                </div>

                                <Field id="name" label="Nazwa konkursu *" error={errors.name} hint={`${form.name.length}/255 znaków`}>
                                    <input id="name" name="name" type="text" placeholder="np. KOALA — Algorytmy i Logika"
                                           maxLength={255} value={form.name} onChange={handleChange}
                                           aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} />
                                </Field>

                                <Field id="description" label="Krótki opis konkursu" error={errors.description} hint={`${form.description.length}/5000 znaków`}>
                  <textarea id="description" name="description" rows={4} maxLength={5000}
                            placeholder="Opisz charakter i cele konkursu..." value={form.description}
                            onChange={handleChange} aria-invalid={Boolean(errors.description)} />
                                </Field>

                                <div className="contest-two-cols">
                                    <fieldset className="contest-category-fieldset">
                                        <legend>Kategoria uczestników *</legend>
                                        <div className="contest-category-options">
                                            <label className={`contest-category-option ${form.participantCategory === "PRIMARY" ? "is-selected" : ""}`}>
                                                <input type="radio" name="participantCategory" value="PRIMARY" checked={form.participantCategory === "PRIMARY"} onChange={handleChange} />
                                                <span><strong>Szkoły podstawowe</strong><small>Klasy 6–8</small></span>
                                            </label>
                                            <label className={`contest-category-option ${form.participantCategory === "SECONDARY" ? "is-selected" : ""}`}>
                                                <input type="radio" name="participantCategory" value="SECONDARY" checked={form.participantCategory === "SECONDARY"} onChange={handleChange} />
                                                <span><strong>Szkoły ponadpodstawowe</strong><small>Licea i technika</small></span>
                                            </label>
                                        </div>
                                        {errors.participantCategory && <p className="contest-field-error" role="alert">{errors.participantCategory}</p>}
                                    </fieldset>

                                    <Field id="maxTeams" label="Maksymalna liczba drużyn *" error={errors.maxTeams}
                                           hint="Wpisz liczbę od 1 do 10000.">
                                        <input id="maxTeams" name="maxTeams" type="number" min="1" max="10000" step="1" placeholder="np. 120"
                                               value={form.maxTeams} onChange={handleChange} aria-invalid={Boolean(errors.maxTeams)} />
                                    </Field>
                                </div>
                            </section>

                            <section className="contest-card" aria-labelledby="dates-heading">
                                <div className="contest-card-heading">
                                    <span className="contest-card-icon" aria-hidden="true">▦</span>
                                    <div><h2 id="dates-heading">Terminy</h2><p>Ustal daty konkursu oraz termin zgłoszeń drużyn.</p></div>
                                    <span className="contest-card-number">02</span>
                                </div>
                                <div className="contest-two-cols">
                                    <Field id="startDate" label="Data rozpoczęcia konkursu *" error={errors.startDate}>
                                        <input id="startDate" name="startDate" type="date"
                                               value={form.startDate} onChange={handleChange} aria-invalid={Boolean(errors.startDate)} />
                                    </Field>
                                    <Field id="endDate" label="Data zakończenia konkursu *" error={errors.endDate}>
                                        <input id="endDate" name="endDate" type="date"
                                               value={form.endDate} onChange={handleChange} aria-invalid={Boolean(errors.endDate)} />
                                    </Field>
                                </div>
                                <Field id="registrationDeadline" label="Termin zakończenia rejestracji drużyn *"
                                       error={errors.registrationDeadline}
                                       hint="Data i godzina; termin nie może wypadać po ostatnim dniu konkursu.">
                                    <input id="registrationDeadline" name="registrationDeadline" type="datetime-local"
                                           value={form.registrationDeadline} onChange={handleChange}
                                           aria-invalid={Boolean(errors.registrationDeadline)} />
                                </Field>
                            </section>

                            <section className="contest-card" aria-labelledby="extra-heading">
                                <div className="contest-card-heading">
                                    <span className="contest-card-icon" aria-hidden="true">ⓘ</span>
                                    <div><h2 id="extra-heading">Dodatkowe informacje</h2><p>Uzupełnij informacje przydatne uczestnikom.</p></div>
                                    <span className="contest-card-number">03</span>
                                </div>
                                <Field id="participantNotes" label="Uwagi dla uczestników (opcjonalnie)"
                                       error={errors.participantNotes}
                                       hint={`${form.participantNotes.length}/5000 znaków`}>
                                    <textarea id="participantNotes" name="participantNotes" rows={4} maxLength={5000}
                                              placeholder="Dodatkowe informacje dla drużyn..."
                                              value={form.participantNotes} onChange={handleChange}
                                              aria-invalid={Boolean(errors.participantNotes)} />
                                </Field>
                            </section>

                            <div className="contest-actions">
                                <button type="button" className="contest-button contest-button--quiet" onClick={resetForm}>Anuluj</button>
                                <button type="button" className="contest-button contest-button--outline" onClick={showPreview}>Podgląd</button>
                                <button type="submit" className="contest-button contest-button--primary">Przejdź do podglądu <span aria-hidden="true">→</span></button>
                            </div>
                            {saveError && <p className="contest-field-error" role="alert">{saveError}</p>}
                            <p className="contest-demo-note">* Pola wymagane. Zapis wymaga zalogowania jako ORGANISER lub ADMIN.</p>
                        </form>

                        <aside className="contest-aside">
                            <div className="contest-promo">
                                <div className="contest-promo-bear" aria-hidden="true">🐨</div>
                                <p className="contest-promo-kicker">✦ DOBRY POCZĄTEK</p>
                                <h2>Stwórz przestrzeń do rywalizacji</h2>
                                <p>Uzupełnij dane konkursu, sprawdź podgląd i potwierdź, gdy wszystko będzie gotowe.</p>
                            </div>
                            <div className="contest-tips">
                                <h3>ⓘ Warto pamiętać</h3>
                                <p><span>1</span> Najpierw ustal wszystkie terminy konkursu.</p>
                                <p><span>2</span> Podgląd pozwoli sprawdzić wpisane informacje.</p>
                                <p><span>3</span> Konkurs zostanie zapisany w bazie po potwierdzeniu.</p>
                            </div>
                            <button type="button" className="contest-sample-button" onClick={fillExample}>Wypełnij danymi przykładowymi</button>
                        </aside>
                    </div>
                )}

                {screen === "preview" && (
                    <section className="contest-card contest-review" aria-labelledby="review-heading">
                        <div className="contest-card-heading">
                            <span className="contest-card-icon" aria-hidden="true">✓</span>
                            <div><h2 id="review-heading">Sprawdź dane konkursu</h2><p>To ostatni krok przed zapisaniem konkursu w bazie.</p></div>
                        </div>
                        <dl className="contest-summary-grid">
                            <SummaryItem label="Nazwa konkursu">{form.name.trim()}</SummaryItem>
                            <SummaryItem label="Kategoria">{CATEGORY_NAMES[form.participantCategory]}</SummaryItem>
                            <SummaryItem label="Opis">{form.description.trim()}</SummaryItem>
                            <SummaryItem label="Limit drużyn">{form.maxTeams}</SummaryItem>
                            <SummaryItem label="Początek konkursu">{formatDate(form.startDate)}</SummaryItem>
                            <SummaryItem label="Koniec konkursu">{formatDate(form.endDate)}</SummaryItem>
                            <SummaryItem label="Koniec rejestracji">{formatDateTime(form.registrationDeadline)}</SummaryItem>
                            <SummaryItem label="Uwagi dla uczestników">{form.participantNotes.trim()}</SummaryItem>
                        </dl>
                        {saveError && <p className="contest-field-error" role="alert">{saveError}</p>}
                        <div className="contest-actions">
                            <button type="button" className="contest-button contest-button--outline" onClick={() => setScreen("form")} disabled={saving}>← Wróć do edycji</button>
                            <button type="button" className="contest-button contest-button--primary" onClick={confirmCreate} disabled={saving}>{saving ? "Zapisywanie…" : "Utwórz konkurs →"}</button>
                        </div>
                        <p className="contest-demo-note">Zapis jest wykonywany przez API KOALA. Wymaga sesji użytkownika z rolą ORGANISER lub ADMIN.</p>
                    </section>
                )}

                {screen === "success" && (
                    <section className="contest-card contest-success" aria-live="polite">
                        <div className="contest-success-icon" aria-hidden="true">✓</div>
                        <h2>{form.name.trim()}</h2>
                        <p>Konkurs został zapisany w bazie danych ze statusem DRAFT.</p>
                        {createdEvent?.id && <p>Identyfikator konkursu: <strong>{createdEvent.id}</strong></p>}
                        <div className="contest-success-dates">
                            <span>Rozpoczęcie: <strong>{formatDate(form.startDate)}</strong></span>
                            <span>Zakończenie: <strong>{formatDate(form.endDate)}</strong></span>
                        </div>
                        <button type="button" className="contest-button contest-button--primary" onClick={resetForm}>Utwórz kolejny konkurs →</button>
                    </section>
                )}
            </main>
        </div>
    );
}

export default CreateContestPage;
