import AddStageForm from "./AddStageForm";
import StageCard from "./StageCard";
import { useStageManager } from "./useStageManager";
import "./StageManager.css";

/** Contest page section where the organiser adds and orders stages and their tasks. */
function StageManager({ eventId }) {
  const {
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
  } = useStageManager(eventId);

  return (
    <section className="contest-details-card stage-manager">
      <h2>Etapy i zadania</h2>
      <p className="stage-manager-intro">
        Uczestnicy zobaczą etapy i zadania w tej samej kolejności. Zmienisz ją strzałkami.
      </p>

      {loading && <p role="status">Ładowanie etapów i zadań...</p>}

      {!loading && loadError && (
        <p className="alert alert-error" role="alert">
          {loadError}
        </p>
      )}

      {!loading && !loadError && (
        <>
          {moveError && (
            <p className="alert alert-error" role="alert">
              {moveError}
            </p>
          )}

          {stages.length === 0 ? (
            <p className="stage-empty">Konkurs nie ma jeszcze etapów. Dodaj pierwszy, aby tworzyć w nim zadania.</p>
          ) : (
            <ol className="stage-list">
              {stages.map((stage, index) => (
                <StageCard
                  key={stage.id}
                  stage={stage}
                  index={index}
                  stageCount={stages.length}
                  tasks={tasks.filter((task) => task.stageId === stage.id)}
                  saving={saving}
                  onMoveStage={moveStage}
                  onMoveTask={moveTask}
                  onAddTask={addTask}
                  onEditStage={editStage}
                  onEditTask={editTask}
                  onDeleteTask={removeTask}
                  onDeleteStage={removeStage}
                />
              ))}
            </ol>
          )}

          <AddStageForm saving={saving} onAdd={addStage} />
        </>
      )}
    </section>
  );
}

export default StageManager;
