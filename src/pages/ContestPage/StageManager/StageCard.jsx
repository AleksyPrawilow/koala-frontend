import { useState } from "react";
import Icon from "../../../components/Icon/Icon";
import TaskDescription from "../../../components/TaskDescription/TaskDescription";
import AddTaskForm from "./AddTaskForm";
import MoveButtons from "./MoveButtons";

/** One stage: its tasks in order and the form for adding a new one. */
function StageCard({ stage, index, stageCount, tasks, saving, onMoveStage, onMoveTask, onAddTask }) {
  const [adding, setAdding] = useState(false);

  return (
    <li className="stage-card">
      <header className="stage-card-header">
        <span className="stage-number">Etap {index + 1}</span>
        <h3>{stage.name}</h3>
        <MoveButtons label={stage.name} index={index} count={stageCount} onMove={onMoveStage} />
      </header>

      {tasks.length === 0 ? (
        <p className="stage-empty">Ten etap nie ma jeszcze zadań.</p>
      ) : (
        <ol className="stage-tasks">
          {tasks.map((task, taskIndex) => (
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
              <MoveButtons
                label={task.title}
                index={taskIndex}
                count={tasks.length}
                onMove={(from, offset) => onMoveTask(stage.id, from, offset)}
              />
            </li>
          ))}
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
    </li>
  );
}

export default StageCard;
