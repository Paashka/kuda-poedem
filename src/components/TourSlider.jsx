import { useState } from "react";

export default function TourSlider({ tours, favorites, onToggleFavorite, onOpenDetails }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const featured = tours.slice(0, 8);

  if (featured.length === 0) return null;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? featured.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === featured.length - 1 ? 0 : prev + 1));
  };

  const activeTour = featured[currentIndex];
  const isFav = favorites.includes(activeTour.id);

  return (
    <section className="mb-5">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h4 fw-bold mb-0">Популярные направления месяца</h2>
        <span className="text-muted small">
          {currentIndex + 1} / {featured.length}
        </span>
      </div>

      <div
        className="position-relative shadow rounded-4 overflow-hidden"
        style={{ height: "350px" }}
      >
        <img
          src={activeTour.image}
          alt={activeTour.title}
          className="w-100 h-100"
          style={{ objectFit: "cover" }}
        />

        <button
          type="button"
          className={`kp-fav-btn ${isFav ? "is-fav" : ""}`}
          style={{ top: 18, right: 18, width: 42, height: 42, fontSize: "1.2rem" }}
          onClick={() => onToggleFavorite(activeTour.id)}
          title={isFav ? "Убрать из избранного" : "В избранное"}
        >
          <i className={`bi ${isFav ? "bi-heart-fill" : "bi-heart"}`}></i>
        </button>

        <button
          type="button"
          className="btn btn-light position-absolute top-50 start-0 translate-middle-y ms-3 rounded-circle shadow"
          onClick={handlePrev}
        >
          <i className="bi bi-chevron-left"></i>
        </button>
        <button
          type="button"
          className="btn btn-light position-absolute top-50 end-0 translate-middle-y me-3 rounded-circle shadow"
          onClick={handleNext}
        >
          <i className="bi bi-chevron-right"></i>
        </button>

        <div
          className="position-absolute bottom-0 start-0 end-0 p-4 text-white d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3"
          style={{
            background: "linear-gradient(transparent, rgba(15, 23, 42, 0.9))",
          }}
        >
          <div>
            <span className="badge bg-primary mb-2">
              Топ {currentIndex + 1} • {activeTour.days} дней
            </span>
            <h3 className="h3 fw-bold mb-1">{activeTour.title}</h3>
            <p className="mb-1 text-light small">{activeTour.description}</p>
            <span className="fw-bold fs-4 text-warning">
              от {Number(activeTour.price).toLocaleString("ru-RU")} ₽
            </span>
          </div>

          <button
            type="button"
            className="btn btn-kp rounded-pill px-4 py-2 text-nowrap"
            onClick={() => onOpenDetails(activeTour)}
          >
            Подробнее о туре <i className="bi bi-arrow-right ms-1"></i>
          </button>
        </div>
      </div>
    </section>
  );
}
