export default function MyTripsPage({
  bookings,
  onCancelBooking,
  onGoToCatalog,
  currentUser,
  onGoToLogin,
}) {
  if (!currentUser) {
    return (
      <div className="bg-white rounded-4 p-5 text-center shadow-sm my-4">
        <div
          className="rounded-circle bg-light text-primary d-inline-flex align-items-center justify-content-center mb-3"
          style={{ width: 72, height: 72, fontSize: "2rem" }}
        >
          <i className="bi bi-briefcase"></i>
        </div>
        <h1 className="h3 fw-bold mb-2">Раздел «Мои поездки»</h1>
        <p className="text-muted mx-auto mb-4" style={{ maxWidth: 460 }}>
          Войдите в свой аккаунт или зарегистрируйтесь, чтобы оформлять бронирования и отслеживать статус предстоящих путешествий.
        </p>
        <button
          type="button"
          className="btn btn-kp btn-lg rounded-pill px-5"
          onClick={onGoToLogin}
        >
          Войти или зарегистрироваться
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="kp-catalog-banner mb-4 shadow-sm">
        <h1 className="h2 fw-bold mb-1">Мои поездки</h1>
        <p className="mb-0 text-white-50">
          Управляйте оформленными заявками на туры, {currentUser.fullName}
        </p>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-white rounded-4 p-5 text-center shadow-sm">
          <div
            className="rounded-circle bg-light text-primary d-inline-flex align-items-center justify-content-center mb-3"
            style={{ width: 72, height: 72, fontSize: "2rem" }}
          >
            <i className="bi bi-airplane"></i>
          </div>
          <h2 className="h4 fw-bold mb-2">У вас пока нет забронированных туров</h2>
          <p className="text-muted mx-auto mb-4" style={{ maxWidth: 440 }}>
            Выберите подходящий тур в каталоге, откройте его карточку и нажмите «Забронировать тур».
          </p>
          <button
            type="button"
            className="btn btn-kp btn-lg rounded-pill px-4"
            onClick={onGoToCatalog}
          >
            Подобрать путешествие <i className="bi bi-arrow-right ms-2"></i>
          </button>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {bookings.map((b) => (
            <div key={b.id} className="bg-white rounded-4 p-3 p-md-4 shadow-sm">
              <div className="row align-items-center g-3">
                <div className="col-md-3">
                  <img
                    src={b.tourImage}
                    alt={b.tourTitle}
                    className="w-100 rounded-3"
                    style={{ height: 130, objectFit: "cover" }}
                  />
                </div>
                <div className="col-md-6">
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <span className="badge bg-success-subtle text-success border border-success-subtle">
                      {b.status || "Подтверждена"}
                    </span>
                    <span className="text-muted small">Заявка №{b.id}</span>
                  </div>
                  <h3 className="h5 fw-bold mb-2">{b.tourTitle}</h3>
                  <div className="d-flex flex-wrap gap-3 small text-secondary">
                    <span>
                      <i className="bi bi-calendar-event text-primary me-1"></i>
                      Дата выезда: <strong>{b.travelDate}</strong>
                    </span>
                    <span>
                      <i className="bi bi-clock text-primary me-1"></i>
                      Длительность: <strong>{b.tourDays} дн.</strong>
                    </span>
                    <span>
                      <i className="bi bi-people text-primary me-1"></i>
                      Туристов: <strong>{b.guests}</strong>
                    </span>
                  </div>
                  {b.comment && (
                    <div className="small text-muted mt-2">
                      Комментарий: <em>{b.comment}</em>
                    </div>
                  )}
                </div>
                <div className="col-md-3 text-md-end">
                  <div className="text-muted small">Стоимость заявки</div>
                  <div className="h4 fw-bold text-primary mb-3">
                    {Number(b.totalPrice).toLocaleString("ru-RU")} ₽
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm rounded-pill px-3"
                    onClick={() => onCancelBooking(b.id)}
                  >
                    Отменить заявку
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
