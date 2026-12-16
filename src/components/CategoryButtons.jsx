import { CATEGORY_META } from "../data.js";

export default function CategoryButtons({ selectedCategories, onToggleCategory }) {
  return (
    <section className="mb-5">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h3 fw-bold mb-0">Сначала выберите, что вам хочется</h2>
        {selectedCategories.length > 0 && (
          <span className="badge bg-primary rounded-pill px-3 py-2">
            Выбрано: {selectedCategories.length}
          </span>
        )}
      </div>

      <div className="row row-cols-2 row-cols-md-4 g-3">
        {CATEGORY_META.map((cat) => {
          const isSelected = selectedCategories.includes(cat.id);
          return (
            <div className="col" key={cat.id}>
              <div
                className={`kp-cat-tile ${isSelected ? "selected" : ""}`}
                onClick={() => onToggleCategory(cat.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") onToggleCategory(cat.id);
                }}
              >
                <img src={cat.img} alt={cat.label} />
                <div className="kp-cat-label">
                  <span className="kp-cat-badge-icon">
                    <i className={`bi ${isSelected ? "bi-check-lg" : cat.icon}`}></i>
                  </span>
                  <span>{cat.label}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
