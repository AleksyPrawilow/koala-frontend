
import { useState } from "react";
import { Link } from "react-router-dom";
import "./ContestPage.css";

// KOALA-70 — strona konkursu.
// Na razie korzystamy z danych demonstracyjnych.
// Integrację z backendem dodamy w kolejnym etapie.

const contest = {
    name: "KOALA 2027 — Algorytmy i Logika",
    description:
        "Drużynowy konkurs matematyczno-informatyczny dla uczniów szkół ponadpodstawowych.",
    category: "Szkoły ponadpodstawowe",
    maxTeams: 120,
    startDate: "1 marca 2027",
    endDate: "15 czerwca 2027",
    registrationDeadline: "20 lutego 2027, godz. 23:59",
    status: "Rejestracja otwarta",
};

const news = [
    {
        id: 1,
        title: "Rozpoczęła się rejestracja do konkursu",
        date: "15 stycznia 2027",
        content:
            "Zapraszamy szkoły do zgłaszania drużyn do konkursu KOALA 2027. Rejestracja trwa do 20 lutego. Zgłoszenie można rozpocząć przyciskiem znajdującym się na górze strony.",
    },
    {
        id: 2,
        title: "Opublikowano harmonogram konkursu",
        date: "12 stycznia 2027",
        content:
            "Udostępniliśmy najważniejsze daty dotyczące konkursu. Pierwszy etap rozpocznie się 1 marca, a zakończenie konkursu planowane jest na 15 czerwca 2027 roku.",
    },
    {
        id: 3,
        title: "Informacje organizacyjne dla drużyn",
        date: "8 stycznia 2027",
        content:
            "Każda drużyna powinna reprezentować jedną szkołę. Szczegółowe informacje organizacyjne będą publikowane na stronie konkursu.",
    },
];

function ContestPage() {
    const [screen, setScreen] = useState("contest");
    const [role, setRole] = useState("USER");
    const [accountOpen, setAccountOpen] = useState(false);
    const [expandedNews, setExpandedNews] = useState(null);

    const isOrganiser = role === "ORGANISER" || role === "ADMIN";

    function changeScreen(nextScreen) {
        setScreen(nextScreen);
        setAccountOpen(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    return (
        <div className="kc-page">
            <header className="kc-header">
                <div className="kc-header-inner">
                    <div className="kc-logo" onClick={() => changeScreen("contests")}>
                        <span className="kc-logo-icon">🐨</span>
                        <div>
                            <strong>KOALA</strong>
                            <small>Konkurs Matematyczno-Informatyczny</small>
                        </div>
                    </div>

                    <nav className="kc-navigation">
                        <button
                            className={screen === "contest" ? "kc-nav-active" : ""}
                            onClick={() => changeScreen("contests")}
                        >
                            Konkursy
                        </button>

                        <a href="#aktualnosci" onClick={() => setScreen("contest")}>
                            Aktualności
                        </a>

                        <a href="#o-konkursie" onClick={() => setScreen("contest")}>
                            O konkursie
                        </a>
                    </nav>

                    <div className="kc-account-wrapper">
                        <button
                            className="kc-account-button"
                            onClick={() => setAccountOpen(!accountOpen)}
                            aria-expanded={accountOpen}
                        >
              <span className="kc-avatar">
                {role === "ADMIN"
                    ? "AD"
                    : role === "ORGANISER"
                        ? "OR"
                        : "UK"}
              </span>
                            Moje konto
                            <span>⌄</span>
                        </button>

                        {accountOpen && (
                            <div className="kc-account-menu">
                                <p>Rola demonstracyjna</p>

                                <button onClick={() => { setRole("USER"); setAccountOpen(false); }}>
                                    Uczestnik
                                </button>

                                <button onClick={() => { setRole("ORGANISER"); setAccountOpen(false); }}>
                                    Organizator
                                </button>

                                <button onClick={() => { setRole("ADMIN"); setAccountOpen(false); }}>
                                    Administrator
                                </button>

                                {isOrganiser && (
                                    <>
                                        <hr />
                                        <button onClick={() => changeScreen("management")}>
                                            Zarządzaj konkursem
                                        </button>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <main className="kc-container">

                {screen === "contest" && (
                    <>
                        <button
                            className="kc-back"
                            onClick={() => changeScreen("contests")}
                        >
                            ← Wróć do konkursów
                        </button>

                        <section className="kc-hero">
                            <div className="kc-hero-content">
                                <div className="kc-hero-labels">
                                    <span className="kc-edition">🏆 EDYCJA 2027</span>
                                    <span className="kc-status">
                    ● {contest.status}
                  </span>
                                </div>

                                <h1>{contest.name}</h1>
                                <p>{contest.description}</p>

                                <div className="kc-hero-actions">
                                    <Link
                                        to="/teams/new"
                                        className="kc-button kc-button-primary"
                                    >
                                        ♧ Zgłoś drużynę →
                                    </Link>

                                    <button
                                        className="kc-button kc-button-outline"
                                        onClick={() => changeScreen("tasks")}
                                    >
                                        〈/〉 Przejdź do zadań
                                    </button>
                                </div>
                            </div>

                            <div className="kc-hero-art" aria-hidden="true">
                                <div className="kc-art-grid"></div>
                                <div className="kc-art-symbol">〈/〉</div>
                            </div>
                        </section>

                        <div className="kc-content-grid">
                            <div className="kc-main-column">

                                <section className="kc-card" id="o-konkursie">
                                    <div className="kc-section-heading">
                                        <span className="kc-section-number">01</span>
                                        <h2>O konkursie</h2>
                                    </div>

                                    <p>
                                        KOALA to drużynowy konkurs dla uczniów szkół
                                        ponadpodstawowych. Łączy matematykę z informatyką:
                                        uczestnicy wspólnie rozwiązują zagadki logiczne,
                                        projektują algorytmy i sprawdzają swoje pomysły
                                        w praktyce.
                                    </p>

                                    <p>
                                        Drużyny reprezentują swoje szkoły. Rywalizacja
                                        obejmuje etap kwalifikacyjny i finał.
                                    </p>
                                </section>

                                <section className="kc-card">
                                    <div className="kc-section-heading">
                                        <span className="kc-section-number">02</span>
                                        <h2>Zasady uczestnictwa</h2>
                                    </div>

                                    <ul className="kc-rules">
                                        <li>W konkursie startują drużyny reprezentujące swoje szkoły.</li>
                                        <li>Uczestnicy muszą spełniać wymagania kategorii konkursowej.</li>
                                        <li>Drużynę należy zarejestrować przez formularz zgłoszeniowy.</li>
                                        <li>Konkurs składa się z etapu kwalifikacyjnego i finału.</li>
                                    </ul>
                                </section>

                                <section className="kc-card" id="aktualnosci">
                                    <div className="kc-section-heading">
                                        <span className="kc-section-number">03</span>
                                        <h2>Aktualności i komunikaty</h2>
                                    </div>

                                    <div className="kc-news-list">
                                        {news.map((item) => (
                                            <div className="kc-news-item" key={item.id}>
                                                <button
                                                    className="kc-news-button"
                                                    onClick={() =>
                                                        setExpandedNews(
                                                            expandedNews === item.id ? null : item.id
                                                        )
                                                    }
                                                    aria-expanded={expandedNews === item.id}
                                                >
                          <span>
                            <strong>{item.title}</strong>
                            <small>{item.date}</small>
                          </span>

                                                    <span className="kc-news-arrow">
                            {expandedNews === item.id ? "⌃" : "⌄"}
                          </span>
                                                </button>

                                                {expandedNews === item.id && (
                                                    <p className="kc-news-content">
                                                        {item.content}
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            </div>

                            <aside className="kc-sidebar">
                                <section className="kc-card">
                                    <h3>▦ Najważniejsze terminy</h3>

                                    <div className="kc-info-row">
                                        <span>Rozpoczęcie konkursu</span>
                                        <strong>{contest.startDate}</strong>
                                    </div>

                                    <div className="kc-info-row">
                                        <span>Zakończenie konkursu</span>
                                        <strong>{contest.endDate}</strong>
                                    </div>

                                    <div className="kc-info-row">
                                        <span>Termin zgłaszania drużyn</span>
                                        <strong className="kc-highlight">
                                            {contest.registrationDeadline}
                                        </strong>
                                    </div>
                                </section>

                                <section className="kc-card">
                                    <h3>ⓘ Informacje organizacyjne</h3>

                                    <div className="kc-detail-row">
                                        <span>Kategoria</span>
                                        <strong>{contest.category}</strong>
                                    </div>

                                    <div className="kc-detail-row">
                                        <span>Limit drużyn</span>
                                        <strong>{contest.maxTeams}</strong>
                                    </div>

                                    <div className="kc-detail-row">
                                        <span>Organizator</span>
                                        <strong>KOALA</strong>
                                    </div>

                                    <div className="kc-detail-row">
                                        <span>Status konkursu</span>
                                        <strong className="kc-highlight">
                                            {contest.status}
                                        </strong>
                                    </div>
                                </section>

                                <div className="kc-promo">
                                    <div>
                                        <h3>Dołącz do KOALI!</h3>
                                        <p>Zbierz drużynę i podejmij wyzwanie.</p>
                                    </div>
                                    <span>🐨</span>
                                </div>
                            </aside>
                        </div>
                    </>
                )}

                {screen === "contests" && (
                    <section className="kc-placeholder">
                        <span className="kc-placeholder-icon">🐨</span>
                        <h1>Konkursy KOALA</h1>
                        <p>Wybierz konkurs, aby zobaczyć jego szczegóły.</p>

                        <button
                            className="kc-contest-tile"
                            onClick={() => changeScreen("contest")}
                        >
                            <strong>{contest.name}</strong>
                            <span>{contest.description}</span>
                            <small>Otwórz stronę konkursu →</small>
                        </button>
                    </section>
                )}

                {screen === "tasks" && (
                    <section className="kc-placeholder">
                        <div className="kc-placeholder-icon">〈/〉</div>
                        <h1>Zadania konkursowe</h1>
                        <p>
                            Tutaj zostanie podłączony moduł zadań konkursowych,
                            przygotowywany przez Aleksego.
                        </p>

                        <button
                            className="kc-button kc-button-primary"
                            onClick={() => changeScreen("contest")}
                        >
                            ← Wróć do konkursu
                        </button>
                    </section>
                )}

                {screen === "management" && (
                    <section className="kc-placeholder">
                        <div className="kc-placeholder-icon">⚙</div>
                        <h1>Zarządzanie konkursem</h1>
                        <p>
                            Ta sekcja będzie dostępna dla organizatora
                            lub administratora. Integrację dodamy później.
                        </p>

                        <button
                            className="kc-button kc-button-primary"
                            onClick={() => changeScreen("contest")}
                        >
                            ← Wróć do konkursu
                        </button>
                    </section>
                )}
            </main>

            <footer className="kc-footer">
                <span>KOALA / Konkurs Matematyczno-Informatyczny</span>
                <span>Prototyp — dane przykładowe</span>
            </footer>
        </div>
    );
}

export default ContestPage;
