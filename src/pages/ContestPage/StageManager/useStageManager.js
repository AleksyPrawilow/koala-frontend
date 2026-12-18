import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCsrfToken } from "../../../api/auth";
import { getEventTasks } from "../../../api/events";
import {
  createStage,
  createTask,
  deleteStage,
  deleteTask,
  getStages,
  reorderStages,
  reorderTasks,
  updateStage,
  updateTask,
} from "../../../api/stages";
import { clearSessionUser } from "../../../utils/sessionUser";

const CONNECTION_ERROR = "Nie udało się połączyć z serwerem.";

function getErrorMessage(status, fallback) {
  if (status === 403) return "Tylko organizator tego konkursu może zarządzać jego zadaniami.";
  if (status === 409) return "Nie można usunąć elementu, ponieważ do zadania przesłano już odpowiedzi.";
  return fallback;
}

/** Returns a copy of the list with the item at index moved by offset (-1 = up, 1 = down). */
function moveItem(items, index, offset) {
  const moved = [...items];
  const [item] = moved.splice(index, 1);
  moved.splice(index + offset, 0, item);
  return moved;
}

/** Loads stages and tasks of one event and exposes the actions of its organiser. */
export function useStageManager(eventId) {
  const navigate = useNavigate();
  const [stages, setStages] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [moveError, setMoveError] = useState("");
  const [saving, setSaving] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);
  const savingRef = useRef(false);

  const handleSessionExpired = useCallback(() => {
    clearSessionUser();
    navigate("/login", { replace: true });
  }, [navigate]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [stagesResult, tasksResult] = await Promise.all([getStages(eventId), getEventTasks(eventId)]);
        if (cancelled) return;

        if (stagesResult.status === 401 || tasksResult.status === 401) {
          handleSessionExpired();
          return;
        }

        const failed = [stagesResult, tasksResult].find((result) => !result.ok);
        if (failed) {
          setLoadError(getErrorMessage(failed.status, "Nie udało się pobrać etapów i zadań konkursu."));
        } else if (!Array.isArray(stagesResult.data) || !Array.isArray(tasksResult.data)) {
          setLoadError("Serwer zwrócił nieprawidłową listę etapów lub zadań.");
        } else {
          setStages(stagesResult.data);
          setTasks(tasksResult.data);
          setLoadError("");
        }
      } catch {
        if (!cancelled) setLoadError(CONNECTION_ERROR);
      }
      if (!cancelled) setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [eventId, handleSessionExpired, reloadCount]);

  /**
   * Runs one change on the server. Calls onSuccess with the response data.
   * Resolves to an error message, or "" when the change was saved.
   */
  async function save(request, onSuccess, errorMessage) {
    if (savingRef.current) return "Poczekaj na zapisanie poprzedniej zmiany.";
    savingRef.current = true;
    setSaving(true);
    setMoveError("");

    try {
      const result = await request(await getCsrfToken());
      if (result.status === 401) {
        handleSessionExpired();
        return "Sesja wygasła.";
      }
      if (!result.ok) return getErrorMessage(result.status, errorMessage);
      onSuccess(result.data);
      return "";
    } catch {
      return CONNECTION_ERROR;
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  function addStage(name) {
    return save(
      (token) => createStage(eventId, { name }, token),
      (stage) => setStages((previous) => [...previous, stage]),
      "Nie udało się dodać etapu."
    );
  }

  function addTask(stageId, task) {
    return save(
      (token) => createTask(eventId, { stageId, ...task }, token),
      (created) => setTasks((previous) => [...previous, created]),
      "Nie udało się dodać zadania."
    );
  }

  async function move(request, onSuccess) {
    if (savingRef.current) return;
    const error = await save(request, onSuccess, "Nie udało się zmienić kolejności. Spróbuj ponownie.");
    if (error) {
      // The list may have been changed in another tab, so show what is really on the server.
      setReloadCount((count) => count + 1);
      setMoveError(error);
    }
  }

  function moveStage(index, offset) {
    const stageIds = moveItem(stages, index, offset).map((stage) => stage.id);
    return move((token) => reorderStages(eventId, stageIds, token), setStages);
  }

  function moveTask(stageId, index, offset) {
    const stageTasks = tasks.filter((task) => task.stageId === stageId);
    const taskIds = moveItem(stageTasks, index, offset).map((task) => task.id);
    return move(
      (token) => reorderTasks(eventId, stageId, taskIds, token),
      (reordered) =>
        setTasks((previous) => [...previous.filter((task) => task.stageId !== stageId), ...reordered])
    );
  }

  function editStage(stageId, name) {
    return save(
      (token) => updateStage(eventId, stageId, { name }, token),
      (updated) =>
        setStages((previous) => previous.map((stage) => (stage.id === updated.id ? updated : stage))),
      "Nie udało się zmienić nazwy etapu."
    );
  }

  function editTask(taskId, task) {
    return save(
      (token) => updateTask(eventId, taskId, task, token),
      (updated) =>
        setTasks((previous) => previous.map((item) => (item.id === updated.id ? updated : item))),
      "Nie udało się zapisać zmian w zadaniu."
    );
  }

  async function removeTask(taskId) {
    if (savingRef.current) return;
    const error = await save(
      (token) => deleteTask(eventId, taskId, token),
      () => {
        setTasks((previous) => previous.filter((task) => task.id !== taskId));
        setReloadCount((count) => count + 1);
      },
      "Nie udało się usunąć zadania."
    );
    if (error) {
      setMoveError(error);
    }
  }

  async function removeStage(stageId) {
    if (savingRef.current) return;
    const error = await save(
      (token) => deleteStage(eventId, stageId, token),
      () => {
        setStages((previous) => previous.filter((stage) => stage.id !== stageId));
        setTasks((previous) => previous.filter((task) => task.stageId !== stageId));
        setReloadCount((count) => count + 1);
      },
      "Nie udało się usunąć etapu."
    );
    if (error) {
      setMoveError(error);
    }
  }

  return {
    stages,
    tasks,
    loading,
    loadError,
    moveError,
    saving,
    addStage,
    addTask,
    editStage,
    editTask,
    moveStage,
    moveTask,
    removeTask,
    removeStage,
  };
}
