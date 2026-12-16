export default function Navbar({
  activePage,
  setActivePage,
  currentUser,
  onLogout,
  favoritesCount,
  bookingsCount,
}) {
  return (
    <nav className="navbar navbar-expand-lg kp-navbar sticky-top py-2">
      <div className="container">
        <a
          className="kp-brand"
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            setActivePage("home");
          }}
        >
          <span className="kp-brand-icon">
            <i className="bi bi-compass-fill"></i>
          </span>
          <span>Куда поедем?</span>
        </a>

        <div className="d-flex align-items-center gap-2 gap-md-3 ms-auto">
          <button
            type="button"
            className={`kp-nav-link ${activePage === "catalog" ? "active" : ""}`}
            onClick={() => setActivePage("catalog")}
          >
            Каталог
          </button>

          <button
            type="button"
            className={`kp-nav-link ${activePage === "trips" ? "active" : ""}`}
            onClick={() => setActivePage("trips")}
          >
            Мои поездки
            {bookingsCount > 0 && (
              <span className="badge rounded-pill bg-primary ms-1">{bookingsCount}</span>
            )}
          </button>

          <button
            type="button"
            className={`kp-nav-link ${activePage === "favorites" ? "active" : ""}`}
            onClick={() => setActivePage("favorites")}
          >
            Избранное
            {favoritesCount > 0 && (
              <span className="badge rounded-pill bg-danger ms-1">{favoritesCount}</span>
            )}
          </button>

          {currentUser ? (
            <div className="dropdown">
              <button
                className="btn btn-light rounded-pill d-inline-flex align-items-center gap-2 border px-3 py-1"
                type="button"
                data-bs-toggle="dropdown"
                onClick={(e) => {
                  const menu = e.currentTarget.nextElementSibling;
                  menu.classList.toggle("show");
                }}
              >
                <span
                  className="kp-profile-btn"
                  style={{ width: 28, height: 28, fontSize: "0.8rem" }}
                >
                  {currentUser.fullName.charAt(0).toUpperCase()}
                </span>
                <span className="fw-semibold small d-none d-sm-inline">
                  {currentUser.fullName.split(" ")[0]}
                </span>
                <i className="bi bi-chevron-down small text-muted"></i>
              </button>
              <ul
                className="dropdown-menu dropdown-menu-end shadow border-0 rounded-4 mt-2 p-2"
                style={{ minWidth: "220px" }}
              >
                <li className="px-3 py-2 border-bottom mb-1">
                  <div className="fw-bold small">{currentUser.fullName}</div>
                  <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                    {currentUser.email}
                  </div>
                </li>
                <li>
                  <button
                    className="dropdown-item rounded-3 py-2"
                    onClick={(e) => {
                      e.currentTarget.closest(".dropdown-menu").classList.remove("show");
                      setActivePage("trips");
                    }}
                  >
                    <i className="bi bi-briefcase me-2 text-primary"></i>Мои поездки ({bookingsCount})
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item rounded-3 py-2"
                    onClick={(e) => {
                      e.currentTarget.closest(".dropdown-menu").classList.remove("show");
                      setActivePage("favorites");
                    }}
                  >
                    <i className="bi bi-heart me-2 text-danger"></i>Избранное ({favoritesCount})
                  </button>
                </li>
                {currentUser.role === "admin" && (
                  <li>
                    <button
                      className="dropdown-item rounded-3 py-2"
                      onClick={(e) => {
                        e.currentTarget.closest(".dropdown-menu").classList.remove("show");
                        setActivePage("admin");
                      }}
                    >
                      <i className="bi bi-plus-circle me-2 text-success"></i>Добавить тур
                    </button>
                  </li>
                )}
                <li>
                  <hr className="dropdown-divider my-1" />
                </li>
                <li>
                  <button
                    className="dropdown-item rounded-3 py-2 text-danger"
                    onClick={(e) => {
                      e.currentTarget.closest(".dropdown-menu").classList.remove("show");
                      onLogout();
                    }}
                  >
                    <i className="bi bi-box-arrow-right me-2"></i>Выйти из аккаунта
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <button
              type="button"
              className="kp-profile-btn"
              title="Войти или зарегистрироваться"
              onClick={() => setActivePage("login")}
            >
              <i className="bi bi-person-fill"></i>
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
