import React, { useState, useEffect, useMemo, Suspense } from "react";
import Navbar from "./components/Navbar.jsx";
import { HeroBanner, QuickSearchForm } from "./components/HeroSection.jsx";
import TourSlider from "./components/TourSlider.jsx";
import CategoryButtons from "./components/CategoryButtons.jsx";
import FilterSidebar from "./components/FilterSidebar.jsx";
import TourCard from "./components/TourCard.jsx";
import { enrichedToursData, enrichTour } from "./data.js";
import { filterAndSortTours } from "./utils/tourHelpers.js";

// Ленивая загрузка второстепенных экранов (Code Splitting)
const TourDetailsPage = React.lazy(() => import("./components/TourDetailsPage.jsx"));
const AuthPages = React.lazy(() => import("./components/AuthPages.jsx"));
const FavoritesPage = React.lazy(() => import("./components/FavoritesPage.jsx"));
const MyTripsPage = React.lazy(() => import("./components/MyTripsPage.jsx"));

const API_BASE = "http://localhost:3001/api";

const PAGE_TITLES = {
  home: "Куда поедем? — Подбор и онлайн-бронирование туров по России",
  catalog: "Каталог туров по России — Куда поедем?",
  details: "Описание тура и бронирование — Куда поедем?",
  login: "Вход в аккаунт — Куда поедем?",
  register: "Регистрация — Куда поедем?",
  favorites: "Избранные направления — Куда поедем?",
  trips: "Мои поездки — Куда поедем?",
};

export default function App() {
  const [activePage, setActivePage] = useState("home");
  const [selectedTourId, setSelectedTourId] = useState(null);

  // Фильтры
  const [budget, setBudget] = useState("");
  const [days, setDays] = useState("");
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("default");

  // Данные туров
  const [allTours, setAllTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("kp_user")) || null;
    } catch {
      return null;
    }
  });
  const [authNotice, setAuthNotice] = useState("");

  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("kp_favorites")) || [];
    } catch {
      return [];
    }
  });

  const [bookings, setBookings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("kp_bookings")) || [];
    } catch {
      return [];
    }
  });

  // Динамическое обновление document.title для SEO и навигации
  useEffect(() => {
    document.title = PAGE_TITLES[activePage] || PAGE_TITLES.home;
  }, [activePage]);

  useEffect(() => {
    fetch(`${API_BASE}/tours`)
      .then((res) => {
        if (!res.ok) throw new Error("API error");
        return res.json();
      })
      .then((data) => {
        const list = Array.isArray(data) && data.length > 0 ? data.map(enrichTour) : enrichedToursData;
        setAllTours(list);
        setLoading(false);
      })
      .catch(() => {
        setAllTours(enrichedToursData);
        setOfflineMode(true);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("kp_user", JSON.stringify(currentUser));
      if (!offlineMode && currentUser.id) {
        fetch(`${API_BASE}/users/${currentUser.id}/favorites`)
          .then((r) => r.json())
          .then((ids) => {
            if (Array.isArray(ids)) setFavorites(ids);
          })
          .catch(() => {});

        fetch(`${API_BASE}/users/${currentUser.id}/bookings`)
          .then((r) => r.json())
          .then((rows) => {
            if (Array.isArray(rows)) setBookings(rows);
          })
          .catch(() => {});
      }
    } else {
      localStorage.removeItem("kp_user");
    }
  }, [currentUser, offlineMode]);

  useEffect(() => {
    localStorage.setItem("kp_favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem("kp_bookings", JSON.stringify(bookings));
  }, [bookings]);

  const filteredTours = useMemo(
    () =>
      filterAndSortTours(allTours, {
        budget,
        days,
        selectedCategories,
        searchQuery,
        sortBy,
      }),
    [allTours, budget, days, selectedCategories, searchQuery, sortBy]
  );

  const handleToggleCategory = (catId) => {
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  const handleSearchFromHero = (newBudget, newDays) => {
    setBudget(newBudget || "");
    setDays(newDays || "");
    setActivePage("catalog");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleResetFilters = () => {
    setBudget("");
    setDays("");
    setSelectedCategories([]);
    setSearchQuery("");
    setSortBy("default");
  };

  const handleOpenDetails = (tour) => {
    setSelectedTourId(tour.id);
    setActivePage("details");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleFavorite = async (tourId) => {
    setFavorites((prev) =>
      prev.includes(tourId) ? prev.filter((id) => id !== tourId) : [...prev, tourId]
    );

    if (currentUser && !offlineMode && currentUser.id) {
      try {
        const res = await fetch(`${API_BASE}/users/${currentUser.id}/favorites/toggle`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tourId }),
        });
        if (res.ok) {
          const updatedIds = await res.json();
          setFavorites(updatedIds);
        }
      } catch {
        // оставляем локальное состояние
      }
    }
  };

  const handleClearFavorites = () => {
    setFavorites([]);
  };

  const handleAuthSuccess = async ({ mode, fullName, email, password }) => {
    const cleanEmail = email.trim().toLowerCase();

    if (!offlineMode) {
      try {
        const endpoint = mode === "register" ? "/auth/register" : "/auth/login";
        const res = await fetch(`${API_BASE}${endpoint}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fullName, email: cleanEmail, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Ошибка авторизации");
        }
        setCurrentUser(data.user);
        setAuthNotice("");
        setActivePage("home");
        return;
      } catch (err) {
        if (err.message && err.message !== "Failed to fetch") {
          throw err;
        }
      }
    }

    const localUsers = JSON.parse(localStorage.getItem("kp_local_users") || "[]");
    if (mode === "register") {
      if (localUsers.some((u) => u.email === cleanEmail)) {
        throw new Error("Пользователь с таким Email уже зарегистрирован");
      }
      const newUser = {
        id: Date.now(),
        fullName: fullName.trim(),
        email: cleanEmail,
        password,
        role: cleanEmail === "admin@kudapoedem.ru" ? "admin" : "client",
      };
      localStorage.setItem("kp_local_users", JSON.stringify([...localUsers, newUser]));
      setCurrentUser(newUser);
    } else {
      const found = localUsers.find((u) => u.email === cleanEmail && u.password === password);
      if (!found) {
        throw new Error("Неверный Email или пароль (или сначала зарегистрируйтесь)");
      }
      setCurrentUser(found);
    }
    setAuthNotice("");
    setActivePage("home");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActivePage("home");
  };

  const handleCreateBooking = async ({ tourId, travelDate, guests, totalPrice, comment }) => {
    const tourObj = allTours.find((t) => t.id === tourId);
    if (!tourObj || !currentUser) return;

    const localBooking = {
      id: Math.floor(1000 + Math.random() * 9000),
      tourId,
      tourTitle: tourObj.title,
      tourImage: tourObj.image,
      tourDays: tourObj.days,
      travelDate,
      guests,
      totalPrice,
      comment,
      status: "Подтверждена",
    };

    if (!offlineMode && currentUser.id) {
      try {
        const res = await fetch(`${API_BASE}/bookings`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: currentUser.id,
            tourId,
            travelDate,
            guests,
            totalPrice,
            comment,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          localBooking.id = data.id;
        }
      } catch {
        // fallback
      }
    }

    setBookings((prev) => [localBooking, ...prev]);
  };

  const handleCancelBooking = async (bookingId) => {
    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
    if (!offlineMode && currentUser?.id) {
      fetch(`${API_BASE}/bookings/${bookingId}?userId=${currentUser.id}`, { method: "DELETE" }).catch(() => {});
    }
  };

  const selectedTour = allTours.find((t) => t.id === selectedTourId) || allTours[0];
  const favoriteTours = allTours.filter((t) => favorites.includes(t.id));

  const fallbackLoader = (
    <div className="text-center py-5">
      <div className="spinner-border text-primary" role="status"></div>
      <p className="mt-2 text-muted small">Загрузка раздела...</p>
    </div>
  );

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
        currentUser={currentUser}
        onLogout={handleLogout}
        favoritesCount={favorites.length}
        bookingsCount={bookings.length}
      />

      {activePage === "login" || activePage === "register" ? (
        <main id="main-content" className="flex-grow-1">
          <Suspense fallback={fallbackLoader}>
            <AuthPages
              mode={activePage}
              setMode={setActivePage}
              onAuthSuccess={handleAuthSuccess}
              authNotice={authNotice}
              onClearNotice={() => setAuthNotice("")}
            />
          </Suspense>
        </main>
      ) : (
        <main id="main-content" className="container my-4 flex-grow-1">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status"></div>
              <p className="mt-2 text-muted">Загрузка туров...</p>
            </div>
          ) : (
            <Suspense fallback={fallbackLoader}>
              {activePage === "home" && (
                <div>
                  <HeroBanner onGoToCatalog={() => setActivePage("catalog")} />

                  <CategoryButtons
                    selectedCategories={selectedCategories}
                    onToggleCategory={handleToggleCategory}
                  />

                  <QuickSearchForm
                    budget={budget}
                    days={days}
                    onSearch={handleSearchFromHero}
                    onGoToCatalog={() => setActivePage("catalog")}
                  />

                  <TourSlider
                    tours={allTours}
                    favorites={favorites}
                    onToggleFavorite={handleToggleFavorite}
                    onOpenDetails={handleOpenDetails}
                  />
                </div>
              )}

              {activePage === "catalog" && (
                <div>
                  <div className="kp-catalog-banner mb-4 shadow-sm">
                    <h1 className="h2 fw-bold mb-3">Варианты поездок для вас</h1>
                    <div className="d-flex flex-wrap gap-2">
                      <span className="kp-pill-stat">
                        <i className="bi bi-calendar3 text-primary"></i>
                        {days ? `до ${days} дней` : "Любая длительность"}
                      </span>
                      <span className="kp-pill-stat">
                        <i className="bi bi-wallet2 text-primary"></i>
                        {budget ? `до ${Number(budget).toLocaleString("ru-RU")} ₽` : "Любой бюджет"}
                      </span>
                      {selectedCategories.length > 0 && (
                        <span className="kp-pill-stat">
                          <i className="bi bi-tags text-primary"></i>
                          Категорий: {selectedCategories.length}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="row g-4">
                    <FilterSidebar
                      budget={budget}
                      setBudget={setBudget}
                      days={days}
                      setDays={setDays}
                      selectedCategories={selectedCategories}
                      onToggleCategory={handleToggleCategory}
                      onReset={handleResetFilters}
                    />

                    <section className="col-lg-9">
                      <div className="bg-white rounded-4 p-3 shadow-sm mb-3 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
                        <div className="input-group" style={{ maxWidth: 340 }}>
                          <span className="input-group-text bg-light border-0">
                            <i className="bi bi-search text-muted"></i>
                          </span>
                          <input
                            type="text"
                            aria-label="Поиск по городу или тегу"
                            className="form-control bg-light border-0"
                            placeholder="Поиск по городу или тегу..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                          />
                        </div>

                        <div className="d-flex align-items-center gap-2">
                          <select
                            aria-label="Сортировка туров"
                            className="form-select form-select-sm rounded-pill"
                            style={{ width: "auto" }}
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                          >
                            <option value="default">По популярности</option>
                            <option value="price_asc">Сначала дешевле</option>
                            <option value="price_desc">Сначала дороже</option>
                            <option value="days_asc">По длительности</option>
                            <option value="rating">По рейтингу</option>
                          </select>

                          <span className="badge bg-primary rounded-pill px-3 py-2">
                            Найдено: {filteredTours.length}
                          </span>
                        </div>
                      </div>

                      {filteredTours.length === 0 ? (
                        <div className="bg-white rounded-4 p-5 text-center shadow-sm">
                          <h3 className="h5 fw-bold mb-2">По вашим параметрам туров не найдено</h3>
                          <p className="text-muted small mb-3">
                            Попробуйте увеличить бюджет, выбрать другую длительность или сбросить фильтры.
                          </p>
                          <button
                            type="button"
                            className="btn btn-kp rounded-pill px-4"
                            onClick={handleResetFilters}
                          >
                            Сбросить фильтры
                          </button>
                        </div>
                      ) : (
                        <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-4">
                          {filteredTours.map((tour) => (
                            <TourCard
                              key={tour.id}
                              tour={tour}
                              isFavorite={favorites.includes(tour.id)}
                              onToggleFavorite={handleToggleFavorite}
                              onOpenDetails={handleOpenDetails}
                            />
                          ))}
                        </div>
                      )}
                    </section>
                  </div>
                </div>
              )}

              {activePage === "details" && selectedTour && (
                <TourDetailsPage
                  tour={selectedTour}
                  isFavorite={favorites.includes(selectedTour.id)}
                  onToggleFavorite={handleToggleFavorite}
                  onBack={() => setActivePage("catalog")}
                  currentUser={currentUser}
                  onRequireAuth={(msg) => {
                    setAuthNotice(msg);
                    setActivePage("login");
                  }}
                  onCreateBooking={handleCreateBooking}
                />
              )}

              {activePage === "favorites" && (
                <FavoritesPage
                  favoriteTours={favoriteTours}
                  onToggleFavorite={handleToggleFavorite}
                  onClearFavorites={handleClearFavorites}
                  onOpenDetails={handleOpenDetails}
                  onGoToCatalog={() => setActivePage("catalog")}
                  currentUser={currentUser}
                  onGoToLogin={() => setActivePage("login")}
                />
              )}

              {activePage === "trips" && (
                <MyTripsPage
                  bookings={bookings}
                  onCancelBooking={handleCancelBooking}
                  onGoToCatalog={() => setActivePage("catalog")}
                  currentUser={currentUser}
                  onGoToLogin={() => setActivePage("login")}
                />
              )}
            </Suspense>
          )}
        </main>
      )}

      <footer className="bg-white py-4 mt-auto border-top text-center text-muted">
        <div className="container">
          <p className="mb-0 small">
            &copy; 2026 Онлайн-турагентство «Куда поедем?». Все права защищены.
          </p>
        </div>
      </footer>
    </div>
  );
}
