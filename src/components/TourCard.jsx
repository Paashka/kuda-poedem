import React from "react";

const TourCard = React.memo(function TourCard({ tour, isFavorite, onToggleFavorite, onOpenDetails }) {
  const tags = tour.tagsText ? tour.tagsText.split(",").map((t) => t.trim()) : [];

  return (
    <div className="col">
      <article className="kp-tour-card h-100 d-flex flex-column">
        <div className="kp-tour-img-wrap">
          <img
            src={tour.image}
            alt={`Тур «${tour.title}» — ${tour.days} дн.`}
            width="400"
            height="210"
            loading="lazy"
            decoding="async"
            style={{ cursor: "pointer" }}
            onClick={() => onOpenDetails(tour)}
          />
          <button
            type="button"
            className={`kp-fav-btn ${isFavorite ? "is-fav" : ""}`}
            aria-label={isFavorite ? `Убрать ${tour.title} из избранного` : `Добавить ${tour.title} в избранное`}
            aria-pressed={isFavorite}
            title={isFavorite ? "Убрать из избранного" : "Добавить в избранное"}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(tour.id);
            }}
          >
            <i className={`bi ${isFavorite ? "bi-heart-fill" : "bi-heart"}`}></i>
          </button>
        </div>

        <div className="p-3 d-flex flex-column flex-grow-1">
          <div className="d-flex justify-content-between align-items-start mb-2">
            <h3
              className="h5 fw-bold mb-0"
              style={{ cursor: "pointer" }}
              onClick={() => onOpenDetails(tour)}
            >
              {tour.title}
            </h3>
            <span className="small fw-semibold text-warning text-nowrap ms-2">
              <i className="bi bi-star-fill"></i> {tour.rating}
            </span>
          </div>

          <div className="d-flex flex-wrap gap-1 mb-2">
            {tags.map((tag, idx) => (
              <span key={idx} className="kp-tag-chip">
                {tag}
              </span>
            ))}
          </div>

          <p className="text-muted small flex-grow-1 mb-3">{tour.description}</p>

          <div className="d-flex align-items-center justify-content-between border-top border-bottom py-2 mb-3">
            <div className="d-flex align-items-center gap-2 fw-semibold small text-dark">
              <i className="bi bi-calendar3 text-primary fs-5"></i>
              <span>{tour.days} дней</span>
            </div>
            <div className="fw-bold fs-6 text-dark">
              <span className="text-primary me-1">₽</span>
              {Number(tour.price).toLocaleString("ru-RU")}
            </div>
          </div>

          <button
            type="button"
            className="btn btn-kp w-100 rounded-pill py-2"
            onClick={() => onOpenDetails(tour)}
          >
            Подробнее <i className="bi bi-arrow-right ms-1"></i>
          </button>
        </div>
      </article>
    </div>
  );
});

export default TourCard;
