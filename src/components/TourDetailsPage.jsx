import { useState } from "react";

export default function TourDetailsPage({
  tour,
  isFavorite,
  onToggleFavorite,
  onBack,
  currentUser,
  onRequireAuth,
  onCreateBooking,
}) {
  const [activeImg, setActiveImg] = useState(tour.gallery?.[0] || tour.image);
  const [activeTab, setActiveTab] = useState("desc");
  const [showBookingForm, setShowBookingForm] = useState(false);

  const [travelDate, setTravelDate] = useState("2026-07-15");
  const [guests, setGuests] = useState(2);
  const [comment, setComment] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const tags = tour.tagsText ? tour.tagsText.split(",").map((t) => t.trim()) : [];
  const pricePerDay = Math.round(Number(tour.price) / Number(tour.days || 1));
  const totalBookingPrice = Number(tour.price) * Number(guests || 1);

  const handleBookClick = () => {
    if (!currentUser) {
      onRequireAuth("Для бронирования тура войдите в аккаунт или зарегистрируйтесь");
      return;
    }
    setShowBookingForm(true);
    setBookingSuccess(false);
  };

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    onCreateBooking({
      tourId: tour.id,
      travelDate,
      guests: Number(guests),
      totalPrice: totalBookingPrice,
      comment,
    });
    setBookingSuccess(true);
    setShowBookingForm(false);
  };

  return (
    <div className="pb-4">
      <button
        type="button"
        className="btn btn-link text-decoration-none text-primary fw-semibold ps-0 mb-3"
        onClick={onBack}
      >
        <i className="bi bi-arrow-left me-2"></i>Назад к поиску
      </button>

      {bookingSuccess && (
        <div className="alert alert-success rounded-4 shadow-sm d-flex align-items-center justify-content-between mb-4">
          <div>
            <i className="bi bi-check-circle-fill me-2"></i>
            <strong>Заявка на тур «{tour.title}» успешно оформлена!</strong> Вы можете отслеживать её статус в разделе «Мои поездки».
          </div>
        </div>
      )}

      <div className="row g-4 mb-4">
        {/* Левая колонка: фотогалерея */}
        <div className="col-lg-7">
          <div className="position-relative mb-3">
            <img
              src={activeImg}
              alt={tour.title}
              className="kp-detail-gallery-main shadow-sm"
            />
            <button
              type="button"
              className={`kp-fav-btn ${isFavorite ? "is-fav" : ""}`}
              style={{ top: 16, right: 16, width: 42, height: 42 }}
              onClick={() => onToggleFavorite(tour.id)}
            >
              <i className={`bi ${isFavorite ? "bi-heart-fill" : "bi-heart"}`}></i>
            </button>
          </div>

          <div className="row row-cols-5 g-2">
            {(tour.gallery || [tour.image]).map((imgUrl, i) => (
              <div className="col" key={i}>
                <img
                  src={imgUrl}
                  alt=""
                  className={`kp-detail-thumb ${activeImg === imgUrl ? "active" : ""}`}
                  onClick={() => setActiveImg(imgUrl)}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Правая колонка: ключевая информация и бронирование */}
        <div className="col-lg-5">
          <div className="bg-white rounded-4 p-4 shadow-sm h-100 d-flex flex-column">
            <h1 className="h2 fw-bold mb-2">{tour.title}</h1>

            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="text-warning fw-bold">
                <i className="bi bi-star-fill me-1"></i>
                {tour.rating}
              </span>
              <span className="text-muted small">({tour.reviewsCount} отзывов)</span>
            </div>

            <div className="d-flex flex-wrap gap-2 mb-3">
              {tags.map((t, idx) => (
                <span key={idx} className="kp-tag-chip">
                  {t}
                </span>
              ))}
            </div>

            <p className="text-secondary mb-4">{tour.description}</p>

            <div className="bg-light rounded-4 p-3 mb-4">
              <div className="d-flex align-items-baseline justify-content-between">
                <div>
                  <span className="fs-3 fw-bold text-dark">
                    от {Number(tour.price).toLocaleString("ru-RU")} ₽
                  </span>
                  <span className="text-muted ms-2">на {tour.days} дней</span>
                </div>
                <span className="badge bg-white text-primary border">
                  ~{pricePerDay.toLocaleString("ru-RU")} ₽ / день
                </span>
              </div>
            </div>

            {!showBookingForm ? (
              <div className="d-grid gap-2 mt-auto">
                <button
                  type="button"
                  className="btn btn-kp btn-lg rounded-pill py-3 shadow-sm"
                  onClick={handleBookClick}
                >
                  Забронировать тур <i className="bi bi-arrow-right ms-2"></i>
                </button>
                <button
                  type="button"
                  className={`btn btn-lg rounded-pill py-2 ${
                    isFavorite ? "btn-outline-danger" : "btn-outline-secondary"
                  }`}
                  onClick={() => onToggleFavorite(tour.id)}
                >
                  <i className={`bi ${isFavorite ? "bi-heart-fill text-danger" : "bi-heart"} me-2`}></i>
                  {isFavorite ? "В избранном" : "Добавить в избранное"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="border rounded-4 p-3 bg-light mt-auto">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h3 className="h6 fw-bold mb-0">Оформление заявки</h3>
                  <button
                    type="button"
                    className="btn-close btn-sm"
                    onClick={() => setShowBookingForm(false)}
                  ></button>
                </div>
                <div className="row g-2 mb-2">
                  <div className="col-7">
                    <label className="form-label small fw-semibold mb-1">Дата выезда</label>
                    <input
                      type="date"
                      className="form-control form-control-sm"
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-5">
                    <label className="form-label small fw-semibold mb-1">Туристов</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      className="form-control form-control-sm"
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="mb-2">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Пожелания к туру (необязательно)"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                </div>
                <div className="d-flex justify-content-between align-items-center mb-2 small">
                  <span className="text-muted">Итого к оплате:</span>
                  <strong className="fs-6 text-primary">
                    {totalBookingPrice.toLocaleString("ru-RU")} ₽
                  </strong>
                </div>
                <button type="submit" className="btn btn-kp btn-sm w-100 rounded-pill py-2">
                  Подтвердить бронирование
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Нижняя секция вкладок */}
      <div className="bg-white rounded-4 p-4 shadow-sm">
        <div className="d-flex flex-wrap border-bottom mb-4 gap-2">
          {[
            { id: "desc", label: "Описание" },
            { id: "program", label: "Программа" },
            { id: "packing", label: "Что взять с собой" },
            { id: "reviews", label: `Отзывы (${tour.reviews?.length || 2})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`kp-detail-tab ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="row g-4">
          <div className="col-lg-8">
            {activeTab === "desc" && (
              <div>
                <h3 className="h5 fw-bold mb-2">О туре</h3>
                <p className="text-secondary mb-3">{tour.description}</p>
                <p className="text-secondary mb-0">{tour.details}</p>
              </div>
            )}

            {activeTab === "program" && (
              <div className="d-flex flex-column gap-3">
                {(tour.program || []).map((item, i) => (
                  <div key={i} className="border rounded-4 p-3 bg-light">
                    <span className="badge bg-primary mb-1">День {item.day}</span>
                    <h4 className="h6 fw-bold mb-1">{item.title}</h4>
                    <p className="small text-secondary mb-0">{item.text}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "packing" && (
              <ul className="list-group list-group-flush">
                {(tour.packing || []).map((item, i) => (
                  <li key={i} className="list-group-item px-0 border-0 d-flex align-items-center gap-2">
                    <i className="bi bi-check2-circle text-primary fs-5"></i>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}

            {activeTab === "reviews" && (
              <div className="d-flex flex-column gap-3">
                {(tour.reviews || []).map((rev, i) => (
                  <div key={i} className="border rounded-4 p-3">
                    <div className="d-flex justify-content-between mb-1">
                      <strong>{rev.author}</strong>
                      <span className="text-muted small">{rev.date}</span>
                    </div>
                    <div className="text-warning small mb-2">
                      {"★".repeat(rev.rating)}
                    </div>
                    <p className="small text-secondary mb-0">{rev.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="col-lg-4">
            <div className="rounded-4 p-4" style={{ background: "#f0f5ff" }}>
              <h4 className="h6 fw-bold mb-3">Почему стоит поехать?</h4>
              <ul className="list-unstyled mb-0 d-flex flex-column gap-2 small">
                {(tour.whyGo || []).map((reason, idx) => (
                  <li key={idx} className="d-flex align-items-start gap-2">
                    <i className="bi bi-check-circle-fill text-success mt-1"></i>
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
