import { CATEGORY_META } from "../data.js";

export default function FilterSidebar({
  budget,
  setBudget,
  days,
  setDays,
  selectedCategories,
  onToggleCategory,
  onReset,
}) {
  const dayOptions = [
    { val: "", label: "Любое" },
    { val: "3", label: "1–3" },
    { val: "5", label: "1–5" },
    { val: "7", label: "1–7" },
    { val: "14", label: "1–14" },
  ];

  const numericBudget = budget ? Number(budget) : 200000;

  return (
    <aside className="col-lg-3">
      <div className="kp-sidebar shadow-sm">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h2 className="h5 fw-bold mb-0 d-flex align-items-center gap-2">
            <i className="bi bi-sliders text-primary"></i> Фильтры
          </h2>
          {(budget || days || selectedCategories.length > 0) && (
            <button
              type="button"
              className="btn btn-link btn-sm text-decoration-none p-0"
              onClick={onReset}
            >
              Сбросить
            </button>
          )}
        </div>

        {/* Бюджет */}
        <div className="mb-4">
          <div className="d-flex justify-content-between align-items-center mb-1">
            <label className="form-label fw-semibold small text-primary mb-0">Бюджет</label>
            <span className="small fw-bold">
              {budget ? `до ${Number(budget).toLocaleString("ru-RU")} ₽` : "Любой"}
            </span>
          </div>
          <input
            type="range"
            className="form-range"
            min="15000"
            max="200000"
            step="5000"
            value={numericBudget}
            onChange={(e) => setBudget(e.target.value)}
          />
          <div className="d-flex justify-content-between text-muted" style={{ fontSize: "0.72rem" }}>
            <span>от 15 000 ₽</span>
            <span>до 200 000 ₽</span>
          </div>
          <input
            type="number"
            className="form-control form-control-sm mt-2 border-0 shadow-sm"
            placeholder="Точная сумма, ₽"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
          />
        </div>

        {/* Количество дней */}
        <div className="mb-4">
          <label className="form-label fw-semibold small text-primary d-block mb-2">
            Количество дней
          </label>
          <div className="d-flex flex-wrap gap-2">
            {dayOptions.map((opt) => (
              <button
                key={opt.label}
                type="button"
                className={`kp-day-pill ${days === opt.val ? "active" : ""}`}
                onClick={() => setDays(opt.val)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Тип отдыха */}
        <div className="mb-3">
          <label className="form-label fw-semibold small text-primary d-block mb-2">
            Тип отдыха
          </label>
          {CATEGORY_META.map((cat) => (
            <div className="form-check mb-1" key={cat.id}>
              <input
                className="form-check-input"
                type="checkbox"
                id={`side-cat-${cat.id}`}
                checked={selectedCategories.includes(cat.id)}
                onChange={() => onToggleCategory(cat.id)}
              />
              <label className="form-check-label small" htmlFor={`side-cat-${cat.id}`}>
                {cat.label}
              </label>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-outline-primary btn-sm w-100 rounded-pill mt-2"
          onClick={onReset}
        >
          Сбросить все фильтры
        </button>
      </div>
    </aside>
  );
}
