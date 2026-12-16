import Icon from "../../components/Icon/Icon";
import { formatDate } from "./homeUtils";

/** Right-hand sidebar card displaying news from GET /api/event-news. */
function NewsSidebar({ news, loading, error }) {
  const sortedNews = Array.isArray(news)
    ? [...news].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    : [];

  return (
    <aside className="news-card" aria-labelledby="news-heading">
      <div className="news-card-header">
        <span className="section-icon" aria-hidden="true">
          <Icon name="megaphone" size={18} />
        </span>
        <h2 id="news-heading">Aktualności</h2>
      </div>

      {loading && (
        <p className="home-state-message">Ładowanie aktualności...</p>
      )}

      {!loading && error && (
        <p className="alert alert-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && sortedNews.length === 0 && (
        <p className="home-state-message">Brak aktualności do wyświetlenia.</p>
      )}

      {!loading && !error && sortedNews.length > 0 && (
        <ul className="news-list">
          {sortedNews.map((item) => (
            <li key={item.id} className="news-item">
              <time className="news-date" dateTime={item.createdAt}>
                {formatDate(item.createdAt)}
              </time>
              <h3 className="news-title">{item.title}</h3>
              <p className="news-content">{item.content}</p>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}

export default NewsSidebar;
