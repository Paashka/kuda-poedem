import { useState } from "react";

export default function AuthPages({
  mode,
  setMode,
  onAuthSuccess,
  authNotice,
  onClearNotice,
}) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (mode === "register" && fullName.trim().length < 2) {
      setError("Укажите ваше имя и фамилию");
      return;
    }
    if (!email.includes("@")) {
      setError("Введите корректный адрес электронной почты");
      return;
    }
    if (password.length < 4) {
      setError("Пароль должен содержать минимум 4 символа");
      return;
    }

    setSubmitting(true);
    try {
      await onAuthSuccess({ mode, fullName, email, password });
    } catch (err) {
      setError(err.message || "Ошибка авторизации");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="kp-auth-wrapper">
      <div className="container">
        <div className="row align-items-center g-4">
          {/* Левая часть баннера как на рег1.jpg и рег2.jpg */}
          <div className="col-lg-6 text-white px-4">
            <h1 className="display-5 fw-bold mb-3" style={{ textShadow: "0 2px 12px rgba(0,0,0,0.35)" }}>
              Путешествия
              <br />
              начинаются
              <br />
              с нас <i className="bi bi-airplane-fill ms-2"></i>
            </h1>
            <p className="lead text-white-50">
              Сохраняйте понравившиеся маршруты в избранное, планируйте бюджет и бронируйте туры по России в один клик.
            </p>
          </div>

          {/* Правая карточка формы */}
          <div className="col-lg-6 col-xl-5 ms-auto">
            <div className="kp-auth-card">
              {mode === "register" && (
                <button
                  type="button"
                  className="btn btn-link text-dark p-0 mb-2 text-decoration-none"
                  onClick={() => {
                    setError("");
                    setMode("login");
                  }}
                >
                  <i className="bi bi-arrow-left fs-5"></i>
                </button>
              )}

              <h2 className="h2 fw-bold text-center mb-2">
                {mode === "login" ? "Вход в аккаунт" : "Регистрация"}
              </h2>

              {mode === "register" && (
                <p className="text-muted small text-center mb-4">
                  Создайте аккаунт, чтобы сохранять поездки и получать персональные рекомендации
                </p>
              )}

              {authNotice && (
                <div className="alert alert-info py-2 px-3 small rounded-3 d-flex justify-content-between align-items-center">
                  <span>{authNotice}</span>
                  <button type="button" className="btn-close btn-sm" onClick={onClearNotice}></button>
                </div>
              )}

              {error && (
                <div className="alert alert-danger py-2 px-3 small rounded-3">{error}</div>
              )}

              <form onSubmit={handleSubmit} className="mt-3">
                {mode === "register" && (
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Имя и фамилия</label>
                    <input
                      type="text"
                      className="form-control rounded-pill px-3 py-2"
                      placeholder="Иван Иванов"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label fw-semibold small">Email</label>
                  <input
                    type="email"
                    className="form-control rounded-pill px-3 py-2"
                    placeholder="name@mail.ru"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold small">Пароль</label>
                  <div className="input-group">
                    <input
                      type={showPass ? "text" : "password"}
                      className="form-control rounded-start-pill px-3 py-2 border-end-0"
                      placeholder={mode === "login" ? "Введите пароль" : "Придумайте пароль"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary rounded-end-pill border-start-0 bg-white text-muted"
                      onClick={() => setShowPass(!showPass)}
                    >
                      <i className={`bi ${showPass ? "bi-eye-slash" : "bi-eye"}`}></i>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-kp w-100 rounded-pill py-2 fw-semibold shadow-sm"
                  disabled={submitting}
                >
                  {submitting
                    ? "Подождите..."
                    : mode === "login"
                    ? "Войти →"
                    : "Зарегистрироваться →"}
                </button>
              </form>

              <div className="text-center mt-4 small">
                {mode === "login" ? (
                  <span className="text-muted">
                    Ещё нет аккаунта?{" "}
                    <button
                      type="button"
                      className="btn btn-link p-0 small fw-semibold text-decoration-none"
                      onClick={() => {
                        setError("");
                        setMode("register");
                      }}
                    >
                      Зарегистрироваться
                    </button>
                  </span>
                ) : (
                  <span className="text-muted">
                    Уже есть аккаунт?{" "}
                    <button
                      type="button"
                      className="btn btn-link p-0 small fw-semibold text-decoration-none"
                      onClick={() => {
                        setError("");
                        setMode("login");
                      }}
                    >
                      Войти
                    </button>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
