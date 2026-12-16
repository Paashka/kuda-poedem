import { useState } from "react";

export function HeroBanner({ onGoToCatalog }) {
  return (
    <section className="kp-hero mb-5">
      <div style={{ maxWidth: "560px" }}>
        <h1 className="display-5 fw-bold mb-3" style={{ lineHeight: 1.15 }}>
          Не знаете,
          <br />
          куда поехать?
        </h1>
        <p className="fs-5 mb-4 text-white-50">
          Подберём поездку под ваши желания, бюджет и время
        </p>
        <button
          type="button"
          className="btn btn-kp btn-lg rounded-pill px-4 py-2 shadow"
          onClick={onGoToCatalog}
        >
          Подобрать поездку <i className="bi bi-arrow-right ms-2"></i>
        </button>
      </div>
    </section>
  );
}

export function QuickSearchForm({ budget, days, onSearch, onGoToCatalog }) {
  const [localBudget, setLocalBudget] = useState(budget || "");
  const [localDays, setLocalDays] = useState(days || "");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(localBudget, localDays);
  };

  return (
    <section className="mb-5">
      <div className="kp-quick-box">
        <form onSubmit={handleSubmit}>
          <div className="row g-3 align-items-end">
            <div className="col-lg-5">
              <div className="d-flex align-items-center gap-3">
                <div
                  className="rounded-circle bg-white text-primary d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm"
                  style={{ width: 52, height: 52, fontSize: "1.4rem" }}
                >
                  <i className="bi bi-geo-alt"></i>
                </div>
                <div>
                  <h2 className="h5 fw-bold mb-1">Далее укажите параметры поездки</h2>
                  <p className="text-muted small mb-0">
                    Мы подберём лучшие варианты с учётом вашего бюджета и количества дней
                  </p>
                </div>
              </div>
            </div>

            <div className="col-sm-5 col-lg-3">
              <label className="form-label fw-semibold small mb-1">Ваш бюджет (₽)</label>
              <input
                type="number"
                className="form-control bg-white border-0 shadow-sm rounded-3 py-2"
                placeholder="Например, 50000"
                value={localBudget}
                onChange={(e) => setLocalBudget(e.target.value)}
              />
            </div>

            <div className="col-sm-4 col-lg-2">
              <label className="form-label fw-semibold small mb-1">Дней</label>
              <input
                type="number"
                className="form-control bg-white border-0 shadow-sm rounded-3 py-2"
                placeholder="7"
                value={localDays}
                onChange={(e) => setLocalDays(e.target.value)}
              />
            </div>

            <div className="col-sm-3 col-lg-2">
              <button
                type="submit"
                className="btn btn-kp w-100 rounded-pill py-2 shadow-sm"
              >
                Показать <i className="bi bi-arrow-right ms-1"></i>
              </button>
            </div>
          </div>
        </form>

        <div className="row g-3 mt-4 pt-2 border-top text-muted small">
          <div className="col-md-4 d-flex align-items-center gap-2">
            <i className="bi bi-search text-primary fs-5"></i>
            <span>Сравниваем варианты</span>
          </div>
          <div className="col-md-4 d-flex align-items-center gap-2">
            <i className="bi bi-shield-check text-primary fs-5"></i>
            <span>Учитываем ваш бюджет</span>
          </div>
          <div className="col-md-4 d-flex align-items-center gap-2">
            <i className="bi bi-signpost-split text-primary fs-5"></i>
            <span>Создаём маршрут</span>
          </div>
        </div>
      </div>

      <div className="text-center mt-4">
        <button
          type="button"
          className="btn btn-kp btn-lg rounded-pill px-5 shadow"
          onClick={onGoToCatalog}
        >
          Посмотреть готовые варианты <i className="bi bi-arrow-right ms-2"></i>
        </button>
      </div>
    </section>
  );
}
