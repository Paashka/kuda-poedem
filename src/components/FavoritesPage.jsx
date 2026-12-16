import TourCard from "./TourCard.jsx";

export default function FavoritesPage({
  favoriteTours,
  onToggleFavorite,
  onClearFavorites,
  onOpenDetails,
  onGoToCatalog,
  currentUser,
  onGoToLogin,
}) {
  const totalCost = favoriteTours.reduce((acc, t) => acc + Number(t.price || 0), 0);
  const avgDays =
    favoriteTours.length > 0
      ? Math.round(
          favoriteTours.reduce((acc, t) => acc + Number(t.days || 0), 0) / favoriteTours.length
        )
      : 0;

  return (
    <div>
      <div className="kp-catalog-banner mb-4 shadow-sm">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div>
            <h1 className="h2 fw-bold mb-1">Избранные направления</h1>
            <p className="mb-0 text-white-50">
              Сохраняйте понравившиеся туры, сравнивайте стоимость и переходите к бронированию
            </p>
          </div>
          {favoriteTours.length > 0 && (
            <div className="d-flex flex-wrap gap-2">
              <span className="kp-pill-stat">
                <i className="bi bi-heart-fill text-danger"></i> {favoriteTours.length} туров
              </span>
              <span className="kp-pill-stat">
                <i className="bi bi-calendar3 text-primary"></i> ~{avgDays} дн. в среднем
              </span>
            </div>
          )}
        </div>
      </div>

      {!currentUser && favoriteTours.length > 0 && (
        <div className="alert alert-primary rounded-4 d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-4">
          <div className="small">
            <i className="bi bi-info-circle-fill me-2"></i>
            Вы просматриваете избранное как гость. Войдите в аккаунт, чтобы синхронизировать список с базой данных.
          </div>
          <button
            type="button"
            className="btn btn-kp btn-sm rounded-pill px-3 text-nowrap"
            onClick={onGoToLogin}
          >
            Войти в аккаунт
          </button>
        </div>
      )}

      {favoriteTours.length === 0 ? (
        <div className="bg-white rounded-4 p-5 text-center shadow-sm">
          <div
            className="rounded-circle bg-light text-danger d-inline-flex align-items-center justify-content-center mb-3"
            style={{ width: 72, height: 72, fontSize: "2rem" }}
          >
            <i className="bi bi-heart"></i>
          </div>
          <h2 className="h4 fw-bold mb-2">В избранном пока пусто</h2>
          <p className="text-muted mx-auto mb-4" style={{ maxWidth: 440 }}>
            Нажимайте на значок сердечка на карточках туров в каталоге, чтобы сохранить лучшие варианты для сравнения.
          </p>
          <button
            type="button"
            className="btn btn-kp btn-lg rounded-pill px-4"
            onClick={onGoToCatalog}
          >
            Перейти в каталог туров <i className="bi bi-arrow-right ms-2"></i>
          </button>
        </div>
      ) : (
        <>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <span className="text-muted small">
              Суммарная стоимость выбранных вариантов:{" "}
              <strong className="text-dark">{totalCost.toLocaleString("ru-RU")} ₽</strong>
            </span>
            <button
              type="button"
              className="btn btn-outline-danger btn-sm rounded-pill px-3"
              onClick={onClearFavorites}
            >
              <i className="bi bi-trash3 me-1"></i>Очистить список
            </button>
          </div>

          <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-4">
            {favoriteTours.map((tour) => (
              <TourCard
                key={tour.id}
                tour={tour}
                isFavorite={true}
                onToggleFavorite={onToggleFavorite}
                onOpenDetails={onOpenDetails}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
