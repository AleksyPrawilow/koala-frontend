import Icon from "../../components/Icon/Icon";
import KoalaArt from "../../components/KoalaArt/KoalaArt";

const TIPS = [
  "Nazwa konkursu musi być unikalna.",
  "Po utworzeniu dodasz zadania i przypiszesz organizatorów.",
  "Konkurs początkowo będzie widoczny jako szkic.",
];

function EventSidebar() {
  return (
    <aside className="side-column">
      <div className="koala-card">
        <KoalaArt />

        <span className="side-kicker">
          <Icon name="sparkles" size={14} /> Dobry początek
        </span>
        <h3>Stwórz przestrzeń do rywalizacji</h3>
        <p>
          Uzupełnij dane konkursu i zapisz go jako wersję roboczą. Opublikujesz go, gdy wszystko
          będzie gotowe.
        </p>
      </div>

      <div className="tips-card">
        <h3>
          <Icon name="info" size={17} /> Warto pamiętać
        </h3>
        <ul>
          {TIPS.map((tip, index) => (
            <li key={tip}>
              <span>{index + 1}</span>
              {tip}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

export default EventSidebar;
