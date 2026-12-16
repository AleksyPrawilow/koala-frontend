import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import "katex/dist/katex.min.css";
import { getEventTasks } from "../../api/events";
import AppLayout from "../../components/AppLayout/AppLayout";
import { ROLES } from "../../constants/roles";
import { clearSessionUser, loadSessionUser } from "../../utils/sessionUser";
import "./EventTasksPage.css";

function EventTasksPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user] = useState(loadSessionUser);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [forbidden, setForbidden] = useState(false);
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0);
  const taskCardRefs = useRef([]);
  const stageGroups = useMemo(() => {
    const groupsByStageId = new Map();

    tasks.forEach((task, taskIndex) => {
      let group = groupsByStageId.get(task.stageId);
      if (!group) {
        group = { stageId: task.stageId, stageNumber: groupsByStageId.size + 1, tasks: [] };
        groupsByStageId.set(task.stageId, group);
      }
      group.tasks.push({ task, taskIndex });
    });

    return [...groupsByStageId.values()];
  }, [tasks]);
  const currentStageNumber =
    stageGroups.find((group) => group.stageId === tasks[currentTaskIndex]?.stageId)?.stageNumber ??
    1;

  useEffect(() => {
    if (!user || user.role !== ROLES.USER) return undefined;

    let cancelled = false;

    async function loadTasks() {
      try {
        const result = await getEventTasks(id);
        if (cancelled) return;

        if (result.status === 401) {
          clearSessionUser();
          navigate("/login", { replace: true });
          return;
        }

        if (result.status === 403) {
          setForbidden(true);
        } else if (!result.ok) {
          setError(
            result.status === 404
              ? "Nie znaleziono konkursu lub jego zadań."
              : "Nie udało się pobrać zadań konkursowych."
          );
        } else if (
          !Array.isArray(result.data) ||
          !result.data.every(
            (task) =>
              task &&
              typeof task.id === "string" &&
              typeof task.stageId === "string" &&
              typeof task.title === "string" &&
              typeof task.description === "string"
          )
        ) {
          setError("Serwer zwrócił nieprawidłową listę zadań.");
        } else {
          setTasks(result.data);
        }
        setLoading(false);
      } catch {
        if (!cancelled) {
          setError("Nie udało się połączyć z serwerem podczas pobierania zadań.");
          setLoading(false);
        }
      }
    }

    loadTasks();
    return () => {
      cancelled = true;
    };
  }, [id, navigate, user]);

  useEffect(() => {
    if (tasks.length === 0) return undefined;

    function updateCurrentTask() {
      const readingPosition = window.innerHeight * 0.35;
      let nextIndex = 0;

      for (let index = 0; index < tasks.length; index += 1) {
        const card = taskCardRefs.current[index];
        if (card && card.getBoundingClientRect().top <= readingPosition) {
          nextIndex = index;
        } else {
          break;
        }
      }

      setCurrentTaskIndex((previousIndex) =>
        previousIndex === nextIndex ? previousIndex : nextIndex
      );
    }

    updateCurrentTask();
    window.addEventListener("scroll", updateCurrentTask, { passive: true });
    window.addEventListener("resize", updateCurrentTask);

    return () => {
      window.removeEventListener("scroll", updateCurrentTask);
      window.removeEventListener("resize", updateCurrentTask);
    };
  }, [tasks.length]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AppLayout sectionLabel="Zadania konkursowe">
      <div className="event-tasks-page">
        <Link to={`/events/${encodeURIComponent(id)}`} className="event-tasks-back">
          ← Wróć do konkursu
        </Link>

        <header className="event-tasks-heading">
          <span className="eyebrow">Konkurs KOALA</span>
          <h1>Zadania konkursowe</h1>
          <p>Zapoznaj się z treścią zadań. Kolejność odpowiada kolejności ustalonej dla konkursu.</p>
        </header>

        {user.role !== ROLES.USER && (
          <section className="event-tasks-state event-tasks-error" role="alert">
            <h2>Brak dostępu</h2>
            <p>Zadania konkursowe są dostępne wyłącznie dla uczestników.</p>
          </section>
        )}

        {user.role === ROLES.USER && loading && (
          <section className="event-tasks-state" role="status">
            Ładowanie zadań...
          </section>
        )}

        {user.role === ROLES.USER && !loading && forbidden && (
          <section className="event-tasks-state event-tasks-error" role="alert">
            <h2>Nie masz dostępu do tych zadań</h2>
            <p>
              Zadania są dostępne dla kapitana drużyny zatwierdzonej w tym konkursie.
              Jeśli Twoja drużyna została już zatwierdzona, skontaktuj się z organizatorem.
            </p>
          </section>
        )}

        {user.role === ROLES.USER && !loading && error && (
          <section className="event-tasks-state event-tasks-error" role="alert">
            <h2>Nie udało się wyświetlić zadań</h2>
            <p>{error}</p>
          </section>
        )}

        {user.role === ROLES.USER && !loading && !error && !forbidden && tasks.length === 0 && (
          <section className="event-tasks-state">
            <h2>Brak zadań</h2>
            <p>W tym konkursie nie ma jeszcze opublikowanych zadań.</p>
          </section>
        )}

        {user.role === ROLES.USER && !loading && !error && !forbidden && tasks.length > 0 && (
          <>
            <section className="event-task-progress" aria-label="Pozycja na liście zadań">
              <div className="event-task-progress-label">
                <span>Bieżące miejsce na liście</span>
                <strong>
                  Etap {currentStageNumber} · zadanie {currentTaskIndex + 1} z {tasks.length}
                </strong>
              </div>
              <div
                className="event-task-progress-track"
                role="progressbar"
                aria-label="Pozycja na liście zadań"
                aria-valuemin={1}
                aria-valuemax={tasks.length}
                aria-valuenow={currentTaskIndex + 1}
                aria-valuetext={`Etap ${currentStageNumber}, zadanie ${currentTaskIndex + 1} z ${tasks.length}`}
              >
                <div
                  className="event-task-progress-fill"
                  style={{ width: `${((currentTaskIndex + 1) / tasks.length) * 100}%` }}
                />
              </div>
              <p>Wskaźnik pokazuje aktualne miejsce podczas przeglądania, nie ukończenie zadań.</p>
            </section>

            <p className="event-task-stage-note">
              Etapy są wyświetlane w kolejności zwróconej przez serwer. Ponieważ harmonogram etapów
              nie jest dostępny, wszystkie zadania są widoczne.
            </p>

            <div className="event-stage-list">
              {stageGroups.map((group) => (
                <section className="event-stage-section" key={group.stageId}>
                  <header className="event-stage-heading">
                    <h2>Etap {group.stageNumber}</h2>
                    <span>Liczba zadań: {group.tasks.length}</span>
                  </header>
                  <ol className="event-stage-tasks">
                    {group.tasks.map(({ task, taskIndex }) => (
                      <li
                        className="event-task-card"
                        key={task.id}
                        ref={(element) => {
                          taskCardRefs.current[taskIndex] = element;
                        }}
                      >
                        <div className="event-task-title">
                          <span>{taskIndex + 1}</span>
                          <h3>{task.title}</h3>
                        </div>
                        <div className="event-task-description">
                          <ReactMarkdown
                            remarkPlugins={[remarkMath]}
                            rehypePlugins={[rehypeKatex]}
                          >
                            {task.description}
                          </ReactMarkdown>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}

export default EventTasksPage;
