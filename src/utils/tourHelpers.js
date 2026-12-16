export function formatGuestLabel(count) {
  const n = Math.abs(Number(count)) || 0;
  const mod100 = n % 100;
  const mod10 = n % 10;
  if (mod100 >= 11 && mod100 <= 14) return `${n} туристов`;
  if (mod10 === 1) return `${n} турист`;
  if (mod10 >= 2 && mod10 <= 4) return `${n} туриста`;
  return `${n} туристов`;
}

export function computeTotalPrice(basePrice, guests) {
  const safeGuests = Math.min(10, Math.max(1, Math.floor(Number(guests) || 1)));
  return Math.max(0, Number(basePrice) || 0) * safeGuests;
}

export function filterAndSortTours(
  tours,
  { budget = '', days = '', selectedCategories = [], searchQuery = '', sortBy = 'default' } = {}
) {
  let list = Array.isArray(tours) ? [...tours] : [];

  if (budget !== '' && Number(budget) > 0) {
    list = list.filter((t) => Number(t.price) <= Number(budget));
  }
  if (days !== '' && Number(days) > 0) {
    list = list.filter((t) => Number(t.days) <= Number(days));
  }
  if (Array.isArray(selectedCategories) && selectedCategories.length > 0) {
    list = list.filter((t) =>
      selectedCategories.some((cat) => (t.types || []).includes(cat))
    );
  }
  if (typeof searchQuery === 'string' && searchQuery.trim()) {
    const q = searchQuery.trim().toLowerCase();
    list = list.filter(
      (t) =>
        (t.title || '').toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q) ||
        (t.tagsText || '').toLowerCase().includes(q)
    );
  }

  if (sortBy === 'price_asc') {
    list.sort((a, b) => Number(a.price) - Number(b.price));
  } else if (sortBy === 'price_desc') {
    list.sort((a, b) => Number(b.price) - Number(a.price));
  } else if (sortBy === 'days_asc') {
    list.sort((a, b) => Number(a.days) - Number(b.days));
  } else if (sortBy === 'rating') {
    list.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
  }

  return list;
}

export function validateAuthForm({ mode, fullName, email, password }) {
  if (mode === 'register' && (!fullName || fullName.trim().length < 2)) {
    return 'Укажите ваше имя и фамилию';
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return 'Введите корректный адрес электронной почты';
  }
  if (!password || password.length < 4) {
    return 'Пароль должен содержать минимум 4 символа';
  }
  return '';
}
