import { useState } from "react";
import ConfirmDialog from "../../../components/ConfirmDialog/ConfirmDialog";
import Icon from "../../../components/Icon/Icon";
import TaskDescription from "../../../components/TaskDescription/TaskDescription";
import AddTaskForm from "./AddTaskForm";
import MoveButtons from "./MoveButtons";

/** One stage: its tasks in order and forms for adding/editing/deleting stages and tasks. */
function StageCard({
  stage,
  index,
  stageCount,
  tasks,
  saving,
  onMoveStage,
  onMoveTask,
  onAddTask,
  onEditStage,
  onEditTask,
  onDeleteTask,
  onDeleteStage,
}) {
  const [adding, setAdding] = useState(false);
  const [editingStage, setEditingStage] = useState(false);
  const [stageNameInput, setStageNameInput] = useState(stage.name);
  const [stageNameError, setStageNameError] = useState("");
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  function startEditingStage() {
    setStageNameInput(stage.name);
    setStageNameError("");
    setEditingStage(true);
  }

  async function handleSaveStageName(event) {
    event.preventDefault();
    const trimmed = stageNameInput.trim();
    if (!trimmed) {
      setStageNameError("Podaj nazwę etapu.");
      return;
    }

    const message = await onEditStage(stage.id, trimmed);
    if (message) {
      setStageNameError(message);
    } else {
      setEditingStage(false);
      setStageNameError("");
    }
  }

  function handleConfirmDelete() {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setPendingDelete(null);

    if (target.type === "stage") {
      onDeleteStage(stage.id);
    } else {
      onDeleteTask(target.task.id);
    }
  }

  return (
    <li className="stage-card">
      <header className="stage-card-header">
        <span className="stage-number">Etap {index + 1}</span>
        {editingStage ? (
          <form className="stage-rename-form" onSubmit={handleSaveStageName} noValidate>
            <input
              type="text"
              aria-label="Nazwa etapu"
              maxLength={255}
              autoFocus
              value={stageNameInput}
              onChange={(event) => {
                setStageNameInput(event.target.value);
                setStageNameError("");
              }}
            />
            <button type="submit" className="btn btn-primary" disabled={saving}>
              Zapisz
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              disabled={saving}
              onClick={() => {
                setEditingStage(false);
                setStageNameError("");
              }}
            >
              Anuluj
            </button>
            {stageNameError && (
              <span className="stage-rename-error" role="alert">
                {stageNameError}
              </span>
            )}
          </form>
        ) : (
          <>
            <h3>{stage.name}</h3>
            <div className="stage-header-actions">
              <MoveButtons label={stage.name} index={index} count={stageCount} onMove={onMoveStage} />
              <button
                type="button"
                className="edit-stage-button"
                aria-label={`Edytuj nazwę etapu: ${stage.name}`}
                title="Edytuj nazwę"
                disabled={saving}
                onClick={startEditingStage}
              >
                <Icon name="edit" size={16} />
                <span>Edytuj</span>
              </button>
              <button
                type="button"
                className="delete-stage-button"
                aria-label={`Usuń etap: ${stage.name}`}
                title="Usuń etap"
                disabled={saving}
                onClick={() => setPendingDelete({ type: "stage" })}
              >
                <Icon name="trash" size={16} />
                <span>Usuń</span>
              </button>
            </div>
          </>
        )}
      </header>

      {tasks.length === 0 ? (
        <p className="stage-empty">Ten etap nie ma jeszcze zadań.</p>
      ) : (
        <ol className="stage-tasks">
          {tasks.map((task, taskIndex) =>
            editingTaskId === task.id ? (
              <li key={task.id} className="stage-task-edit-item">
                <AddTaskForm
                  stageId={stage.id}
                  initialTask={task}
                  heading="Edytuj zadanie"
                  submitLabel="Zapisz zmiany"
                  saving={saving}
                  onSave={(payload) => onEditTask(task.id, payload)}
                  onClose={() => setEditingTaskId(null)}
                />
              </li>
            ) : (
              <li key={task.id}>
                <span className="stage-task-number">{taskIndex + 1}</span>
                <div className="stage-task-body">
                  <h4>{task.title}</h4>
                  {task.description && (
                    <div className="stage-task-description">
                      <TaskDescription>{task.description}</TaskDescription>
                    </div>
                  )}
                  <p className="stage-task-check">
                    {task.autoCheck ? (
                      <>
                        Sprawdzane automatycznie, poprawna odpowiedź: <strong>{task.expectedAnswer}</strong>
                      </>
                    ) : (
                      "Sprawdzane ręcznie"
                    )}
                  </p>
                </div>
                <div className="stage-task-actions">
                  <MoveButtons
                    label={task.title}
                    index={taskIndex}
                    count={tasks.length}
                    onMove={(from, offset) => onMoveTask(stage.id, from, offset)}
                  />
                  <button
                    type="button"
                    className="edit-task-button"
                    aria-label={`Edytuj zadanie: ${task.title}`}
                    title="Edytuj"
                    disabled={saving}
                    onClick={() => setEditingTaskId(task.id)}
                  >
                    <Icon name="edit" size={16} />
                    <span>Edytuj</span>
                  </button>
                  <button
                    type="button"
                    className="delete-task-button"
                    aria-label={`Usuń zadanie: ${task.title}`}
                    title="Usuń"
                    disabled={saving}
                    onClick={() => setPendingDelete({ type: "task", task })}
                  >
                    <Icon name="trash" size={16} />
                    <span>Usuń</span>
                  </button>
                </div>
              </li>
            )
          )}
        </ol>
      )}

      {adding ? (
        <AddTaskForm stageId={stage.id} saving={saving} onAdd={onAddTask} onClose={() => setAdding(false)} />
      ) : (
        <button type="button" className="btn add-task-button" onClick={() => setAdding(true)}>
          <Icon name="plus" />
          Dodaj zadanie
        </button>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={pendingDelete?.type === "stage" ? "Usunąć etap?" : "Usunąć zadanie?"}
        message={
          pendingDelete?.type === "stage"
            ? `Czy na pewno chcesz usunąć etap „${stage.name}” wraz z jego zadaniami? Tej operacji nie można cofnąć.`
            : pendingDelete?.task
              ? `Czy na pewno chcesz usunąć zadanie „${pendingDelete.task.title}”? Tej operacji nie można cofnąć.`
              : ""
        }
        confirmLabel="Usuń"
        busy={saving}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </li>
  );
}

export default StageCard;
