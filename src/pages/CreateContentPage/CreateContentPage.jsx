
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./CreateContentPage.css";

// KOALA-65: demonstracyjny frontend, bez komunikacji z backendem.
const DRAFT_KEY = "koala65-draft";
const PUBLISHED_KEY = "koala65-publications";

const TYPES = [
    { id: "NEWS", title: "Aktualność", info: "Bieżące komunikaty", icon: "ⓘ" },
    { id: "RULES", title: "Zasady konkursu", info: "Regulaminy i wytyczne", icon: "▤" },
    { id: "SCHEDULE", title: "Terminy i harmonogram", info: "Daty i wydarzenia", icon: "▦" },
];

const CONTESTS = [
    "KOALA 2027 — Szkoły podstawowe",
    "KOALA 2027 — Szkoły ponadpodstawowe",
    "KOALA — Algorytmy i Logika",
];

const EMPTY = {
    title: "",
    type: "NEWS",
    contest: CONTESTS[0],
    body: "",
};

function loadDraft() {
    try {
        const saved = JSON.parse(localStorage.getItem(DRAFT_KEY));

        if (!saved || typeof saved !== "object") {
            return { ...EMPTY };
        }

        return {
            title: typeof saved.title === "string" ? saved.title : "",
            type: TYPES.some((t) => t.id === saved.type) ? saved.type : "NEWS",
            contest: CONTESTS.includes(saved.contest) ? saved.contest : CONTESTS[0],
            body: typeof saved.body === "string" ? saved.body : "",
        };
    } catch {
        return { ...EMPTY };
    }
}

function validate(form) {
    const errors = {};

    if (!form.title.trim()) {
        errors.title = "Podaj tytuł publikacji.";
    }

    if (!form.body.trim()) {
        errors.body = "Wpisz treść publikacji.";
    } else if (form.body.trim().length < 10) {
        errors.body = "Treść musi mieć co najmniej 10 znaków.";
    }

    if (!TYPES.some((t) => t.id === form.type)) {
        errors.type = "Wybierz rodzaj treści.";
    }

    if (!CONTESTS.includes(form.contest)) {
        errors.contest = "Wybierz konkurs.";
    }

    return errors;
}

// Podgląd prostego Markdown bez wstrzykiwania HTML.
function inlineMarkdown(text) {
    const parts = text.split(
        /(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g
    );

    return parts.map((part, i) => {
        const link = part.match(
            /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/
        );

        if (link) {
            return (
                <a key={i} href={link[2]} target="_blank" rel="noreferrer">
                    {link[1]}
                </a>
            );
        }

        if (part.startsWith("**") && part.endsWith("**")) {
            return <strong key={i}>{part.slice(2, -2)}</strong>;
        }

        if (part.startsWith("*") && part.endsWith("*")) {
            return <em key={i}>{part.slice(1, -1)}</em>;
        }

        return <span key={i}>{part}</span>;
    });
}

function ContentPreview({ body }) {
    return (
        <div className="cc-article-body">
            {body.split("\n").map((line, i) => {
                if (!line.trim()) {
                    return <div key={i} className="cc-paragraph-space" />;
                }

                if (line.startsWith("## ")) {
                    return <h3 key={i}>{inlineMarkdown(line.slice(3))}</h3>;
                }

                if (/^[-•] /.test(line)) {
                    return (
                        <p key={i} className="cc-list-line">
                            • {inlineMarkdown(line.slice(2))}
                        </p>
                    );
                }

                if (/^\d+\. /.test(line)) {
                    return (
                        <p key={i} className="cc-list-line">
                            {inlineMarkdown(line)}
                        </p>
                    );
                }

                return <p key={i}>{inlineMarkdown(line)}</p>;
            })}
        </div>
    );
}

export default function CreateContentPage() {
    const [form, setForm] = useState(loadDraft);
    const [errors, setErrors] = useState({});
    const [page, setPage] = useState("edit");
    const [attachment, setAttachment] = useState(null);
    const [notice, setNotice] = useState("");

    const editorRef = useRef(null);
    const fileRef = useRef(null);

    function update(name, value) {
        setForm((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: "" }));
        setNotice("");
    }

    function example() {
        setForm({
            title: "Harmonogram konkursu KOALA 2027",
            type: "SCHEDULE",
            contest: CONTESTS[0],
            body:
                "## Najważniejsze terminy\n\n" +
                "Zapraszamy drużyny do udziału w konkursie **KOALA 2027**!\n\n" +
                "- 10 stycznia — rozpoczęcie rejestracji\n" +
                "- 15 lutego — zakończenie zgłoszeń\n" +
                "- 20 marca — pierwszy etap konkursu\n\n" +
                "Więcej informacji na [stronie KOALA](https://koala.poznan.pl).",
        });

        setErrors({});
        setNotice("Wstawiono przykładową publikację.");
    }

    function format(action) {
        const el = editorRef.current;
        if (!el) return;

        const a = el.selectionStart;
        const b = el.selectionEnd;
        const selected = form.body.slice(a, b);

        let replacement = "";

        if (action === "bold") {
            replacement = `**${selected || "tekst"}**`;
        }

        if (action === "italic") {
            replacement = `*${selected || "tekst"}*`;
        }

        if (action === "heading") {
            replacement = `## ${selected || "Nagłówek"}`;
        }

        if (action === "bullets") {
            replacement = (selected || "Pierwszy punkt\nDrugi punkt")
                .split("\n")
                .map((x) => `- ${x}`)
                .join("\n");
        }

        if (action === "numbers") {
            replacement = (selected || "Pierwszy punkt\nDrugi punkt")
                .split("\n")
                .map((x, i) => `${i + 1}. ${x}`)
                .join("\n");
        }

        if (action === "link") {
            replacement = `[${selected || "tekst linku"}](https://example.com)`;
        }

        update(
            "body",
            form.body.slice(0, a) + replacement + form.body.slice(b)
        );

        requestAnimationFrame(() => {
            el.focus();
            el.setSelectionRange(
                a + replacement.length,
                a + replacement.length
            );
        });
    }

    function chooseFile(event) {
        const file = event.target.files?.[0];
        if (!file) return;

        const allowed = /\.(pdf|doc|docx|png|jpe?g)$/i.test(file.name);
        const validSize = file.size <= 10 * 1024 * 1024;

        if (!allowed || !validSize) {
            setNotice(
                "Dozwolone są pliki PDF, DOC, DOCX, JPG i PNG do 10 MB."
            );
            event.target.value = "";
            return;
        }

        setAttachment(file);
        setNotice("");
    }

    function preview(event) {
        event?.preventDefault();

        const next = validate(form);
        setErrors(next);

        if (Object.keys(next).length) {
            setNotice("Uzupełnij wymagane pola.");
            return;
        }

        setPage("preview");
        window.scrollTo(0, 0);
    }

    function saveDraft() {
        try {
            localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
            setNotice("Szkic zapisano lokalnie w przeglądarce.");
        } catch {
            setNotice("Nie udało się zapisać szkicu.");
        }
    }

    function publish() {
        const next = validate(form);
        setErrors(next);

        if (Object.keys(next).length) {
            setPage("edit");
            setNotice("Uzupełnij wymagane pola.");
            return;
        }

        try {
            const existing = JSON.parse(
                localStorage.getItem(PUBLISHED_KEY) || "[]"
            );

            const list = Array.isArray(existing) ? existing : [];

            localStorage.setItem(
                PUBLISHED_KEY,
                JSON.stringify([
                    ...list,
                    {
                        ...form,
                        id: `demo-${Date.now()}`,
                        attachmentName: attachment?.name || null,
                    },
                ])
            );

            localStorage.removeItem(DRAFT_KEY);
            setNotice("");
            setPage("success");
            window.scrollTo(0, 0);
        } catch {
            setNotice(
                "Nie udało się zapisać demonstracyjnej publikacji."
            );
        }
    }

    function reset() {
        if (
            (form.title || form.body) &&
            !window.confirm("Wyczyścić formularz?")
        ) {
            return;
        }

        setForm({ ...EMPTY });
        setErrors({});
        setAttachment(null);

        if (fileRef.current) {
            fileRef.current.value = "";
        }

        setNotice("");
        setPage("edit");
        localStorage.removeItem(DRAFT_KEY);
    }

    return (
        <div className="cc-app">
            <header className="cc-topbar">
                <div className="cc-brand">
                    <span className="cc-bear">🐨</span>
                    <div>
                        <strong>KOALA</strong>
                        <small>Konkurs Matematyczno-Informatyczny</small>
                    </div>
                </div>

                <span className="cc-panel-pill">
          ● &nbsp;Panel edytora
        </span>
            </header>

            <main className="cc-container">
                <Link className="cc-back" to="/organiser">
                    ← Wróć do panelu
                </Link>

                {page === "edit" && (
                    <>
                        <div className="cc-heading">
                            <div>
                <span className="cc-eyebrow">
                  PUBLIKACJE KONKURSOWE
                </span>

                                <h1>Utwórz treść</h1>

                                <p>
                                    Przygotuj informacje, które zostaną
                                    udostępnione uczestnikom konkursu.
                                </p>
                            </div>

                            <span className="cc-status">
                ▣ Szkic roboczy
              </span>
                        </div>

                        <div className="cc-layout">
                            <form
                                className="cc-form"
                                onSubmit={preview}
                                noValidate
                            >
                                <section className="cc-card">
                                    <div className="cc-section-title">
                                        <span>01</span>
                                        <div>
                                            <h2>Informacje podstawowe</h2>
                                            <p>
                                                Określ tytuł, typ oraz konkurs,
                                                którego dotyczy publikacja.
                                            </p>
                                        </div>
                                    </div>

                                    <label htmlFor="cc-title">
                                        Tytuł publikacji *
                                    </label>

                                    <input
                                        id="cc-title"
                                        maxLength={100}
                                        value={form.title}
                                        onChange={(e) =>
                                            update("title", e.target.value)
                                        }
                                        placeholder="np. Harmonogram konkursu KOALA 2027"
                                    />

                                    <small className="cc-help">
                                        {form.title.length}/100 znaków
                                    </small>

                                    {errors.title && (
                                        <p className="cc-error">{errors.title}</p>
                                    )}

                                    <label>Rodzaj treści *</label>

                                    <div className="cc-type-grid">
                                        {TYPES.map((t) => (
                                            <button
                                                className={`cc-type ${
                                                    form.type === t.id
                                                        ? "cc-type--active"
                                                        : ""
                                                }`}
                                                type="button"
                                                key={t.id}
                                                onClick={() => update("type", t.id)}
                                            >
                        <span className="cc-type-icon">
                          {t.icon}
                        </span>
                                                <strong>{t.title}</strong>
                                                <small>{t.info}</small>
                                            </button>
                                        ))}
                                    </div>

                                    {errors.type && (
                                        <p className="cc-error">{errors.type}</p>
                                    )}

                                    <label htmlFor="cc-contest">
                                        Konkurs *
                                    </label>

                                    <select
                                        id="cc-contest"
                                        value={form.contest}
                                        onChange={(e) =>
                                            update("contest", e.target.value)
                                        }
                                    >
                                        {CONTESTS.map((c) => (
                                            <option key={c} value={c}>
                                                {c}
                                            </option>
                                        ))}
                                    </select>

                                    {errors.contest && (
                                        <p className="cc-error">{errors.contest}</p>
                                    )}
                                </section>

                                <section className="cc-card">
                                    <div className="cc-section-title">
                                        <span>02</span>
                                        <div>
                                            <h2>Treść publikacji</h2>
                                            <p>
                                                Przygotuj wiadomość dla
                                                uczestników konkursu.
                                            </p>
                                        </div>
                                    </div>

                                    <label htmlFor="cc-body">
                                        Treść *
                                    </label>

                                    <div className="cc-editor">
                                        <div className="cc-toolbar">
                                            <button
                                                type="button"
                                                title="Pogrubienie"
                                                onClick={() => format("bold")}
                                            >
                                                <b>B</b>
                                            </button>

                                            <button
                                                type="button"
                                                title="Kursywa"
                                                onClick={() => format("italic")}
                                            >
                                                <i>I</i>
                                            </button>

                                            <button
                                                type="button"
                                                title="Nagłówek"
                                                onClick={() => format("heading")}
                                            >
                                                H2
                                            </button>

                                            <button
                                                type="button"
                                                title="Lista punktowana"
                                                onClick={() => format("bullets")}
                                            >
                                                ☷
                                            </button>

                                            <button
                                                type="button"
                                                title="Lista numerowana"
                                                onClick={() => format("numbers")}
                                            >
                                                1.
                                            </button>

                                            <button
                                                type="button"
                                                title="Link"
                                                onClick={() => format("link")}
                                            >
                                                🔗
                                            </button>

                                            <small>Formatowanie Markdown</small>
                                        </div>

                                        <textarea
                                            ref={editorRef}
                                            id="cc-body"
                                            rows={12}
                                            maxLength={20000}
                                            value={form.body}
                                            onChange={(e) =>
                                                update("body", e.target.value)
                                            }
                                            placeholder="Wpisz treść publikacji..."
                                        />
                                    </div>

                                    <small className="cc-help">
                                        {form.body.length}/20000 znaków
                                    </small>

                                    {errors.body && (
                                        <p className="cc-error">{errors.body}</p>
                                    )}
                                </section>

                                <section className="cc-card">
                                    <div className="cc-section-title">
                                        <span>03</span>
                                        <div>
                                            <h2>Dodatkowe materiały</h2>
                                            <p>
                                                Możesz dołączyć dokument pomocniczy.
                                            </p>
                                        </div>
                                    </div>

                                    <label
                                        className="cc-upload"
                                        htmlFor="cc-file"
                                    >
                                        ⇧ &nbsp;
                                        {attachment
                                            ? attachment.name
                                            : "Dodaj załącznik"}

                                        <small>
                                            PDF, DOC, DOCX, JPG, PNG — maks. 10 MB
                                        </small>
                                    </label>

                                    <input
                                        id="cc-file"
                                        ref={fileRef}
                                        type="file"
                                        accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                                        onChange={chooseFile}
                                        className="cc-hidden-file"
                                    />

                                    {attachment && (
                                        <button
                                            className="cc-remove"
                                            type="button"
                                            onClick={() => {
                                                setAttachment(null);

                                                if (fileRef.current) {
                                                    fileRef.current.value = "";
                                                }
                                            }}
                                        >
                                            Usuń załącznik ×
                                        </button>
                                    )}
                                </section>

                                {notice && (
                                    <p className="cc-notice" role="status">
                                        {notice}
                                    </p>
                                )}

                                <div className="cc-actions">
                                    <button
                                        type="button"
                                        className="cc-btn cc-btn--quiet"
                                        onClick={reset}
                                    >
                                        Anuluj
                                    </button>

                                    <div>
                                        <button
                                            className="cc-btn cc-btn--outline"
                                            type="submit"
                                        >
                                            Podgląd
                                        </button>

                                        <button
                                            className="cc-btn cc-btn--outline"
                                            type="button"
                                            onClick={saveDraft}
                                        >
                                            Zapisz szkic
                                        </button>

                                        <button
                                            className="cc-btn cc-btn--primary"
                                            type="button"
                                            onClick={publish}
                                        >
                                            Opublikuj →
                                        </button>
                                    </div>
                                </div>

                                <small className="cc-disclaimer">
                                    * Wersja demonstracyjna —
                                    brak połączenia z backendem.
                                </small>
                            </form>

                            <aside className="cc-side">
                                <div className="cc-promo">
                                    <div className="cc-promo-bear">🐨</div>

                                    <small>
                                        ✦ CENTRUM INFORMACJI
                                    </small>

                                    <h2>
                                        Informuj uczestników na bieżąco
                                    </h2>

                                    <p>
                                        Publikuj aktualności, zasady
                                        i ważne terminy, aby wszystkie
                                        drużyny miały dostęp do
                                        potrzebnych informacji.
                                    </p>
                                </div>

                                <div className="cc-tips">
                                    <h3>ⓘ Warto pamiętać</h3>

                                    <p>① Nadaj publikacji jasny tytuł.</p>
                                    <p>② Sprawdź treść w podglądzie.</p>
                                    <p>③ Zapisz szkic przed zakończeniem pracy.</p>
                                </div>

                                <button
                                    className="cc-example"
                                    type="button"
                                    onClick={example}
                                >
                                    Wypełnij danymi przykładowymi
                                </button>
                            </aside>
                        </div>
                    </>
                )}

                {page === "preview" && (
                    <div className="cc-card cc-preview">
            <span className="cc-eyebrow">
              PODGLĄD PUBLIKACJI
            </span>

                        <p className="cc-preview-meta">
                            {TYPES.find((t) => t.id === form.type)?.title}
                            {" · "}
                            {form.contest}
                        </p>

                        <h1>{form.title}</h1>

                        <ContentPreview body={form.body} />

                        {attachment && (
                            <p className="cc-attachment">
                                ▤ Załącznik: {attachment.name}
                            </p>
                        )}

                        {notice && (
                            <p className="cc-notice">{notice}</p>
                        )}

                        <div className="cc-actions">
                            <button
                                className="cc-btn cc-btn--outline"
                                type="button"
                                onClick={() => setPage("edit")}
                            >
                                ← Wróć do edycji
                            </button>

                            <button
                                className="cc-btn cc-btn--primary"
                                type="button"
                                onClick={publish}
                            >
                                Opublikuj →
                            </button>
                        </div>
                    </div>
                )}

                {page === "success" && (
                    <div className="cc-card cc-success">
                        <div className="cc-check">✓</div>

                        <span className="cc-eyebrow">
              PUBLIKACJA ZAKOŃCZONA
            </span>

                        <h1>Treść została opublikowana</h1>

                        <p>
                            To symulacja. Publikacja została
                            zapisana tylko w tej przeglądarce.
                        </p>

                        <div className="cc-published-title">
                            ▤ &nbsp; {form.title}
                        </div>

                        <button
                            className="cc-btn cc-btn--primary"
                            type="button"
                            onClick={reset}
                        >
                            Utwórz kolejną treść →
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
}
