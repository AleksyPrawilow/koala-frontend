import Icon from "../../../components/Icon/Icon";

/** Up and down arrows that change the position of an item on its list. */
function MoveButtons({ label, index, count, onMove }) {
  return (
    <span className="move-buttons">
      <button
        type="button"
        aria-label={`Przesuń wyżej: ${label}`}
        title="Przesuń wyżej"
        disabled={index === 0}
        onClick={() => onMove(index, -1)}
      >
        <Icon name="chevronUp" />
      </button>
      <button
        type="button"
        aria-label={`Przesuń niżej: ${label}`}
        title="Przesuń niżej"
        disabled={index === count - 1}
        onClick={() => onMove(index, 1)}
      >
        <Icon name="chevronDown" />
      </button>
    </span>
  );
}

export default MoveButtons;
