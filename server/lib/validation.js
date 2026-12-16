import crypto from 'crypto';

export const MIN_GUESTS = 1;
export const MAX_GUESTS = 10;
export const MIN_TOUR_DAYS = 1;
export const MAX_TOUR_DAYS = 30;

export function hashPassword(password) {
  return crypto.createHash('sha256').update(String(password)).digest('hex');
}

export function isValidDateString(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function getTodayMoscow() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Moscow',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

export function calculateTotalPrice(basePrice, guests) {
  const p = Number(basePrice);
  const g = Number(guests);
  if (!Number.isFinite(p) || p <= 0) {
    throw new Error('Некорректная базовая стоимость тура');
  }
  if (!Number.isInteger(g) || g < MIN_GUESTS || g > MAX_GUESTS) {
    throw new Error(`Количество туристов должно быть от ${MIN_GUESTS} до ${MAX_GUESTS}`);
  }
  return Math.round(p * g);
}

export function validateRegistration({ fullName, email, password }) {
  const fields = {};
  if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
    fields.fullName = 'Укажите имя и фамилию (минимум 2 символа)';
  }
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    fields.email = 'Введите корректный адрес электронной почты';
  }
  if (!password || typeof password !== 'string' || password.length < 4) {
    fields.password = 'Пароль должен содержать минимум 4 символа';
  }
  return {
    valid: Object.keys(fields).length === 0,
    fields,
    cleanEmail,
    cleanName: typeof fullName === 'string' ? fullName.trim() : '',
  };
}

export function validateBooking({ userId, tourId, travelDate, guests }, todayStr = getTodayMoscow()) {
  const fields = {};
  if (!Number.isInteger(Number(userId)) || Number(userId) <= 0) {
    fields.userId = 'Требуется авторизация пользователя';
  }
  if (!Number.isInteger(Number(tourId)) || Number(tourId) <= 0) {
    fields.tourId = 'Не указан идентификатор тура';
  }
  if (!isValidDateString(travelDate)) {
    fields.travelDate = 'Укажите корректную дату выезда в формате ГГГГ-ММ-ДД';
  } else if (travelDate < todayStr) {
    fields.travelDate = 'Нельзя оформить бронирование на прошедшую дату';
  }
  const g = Number(guests);
  if (!Number.isInteger(g) || g < MIN_GUESTS || g > MAX_GUESTS) {
    fields.guests = `Количество туристов должно быть от ${MIN_GUESTS} до ${MAX_GUESTS}`;
  }
  return {
    valid: Object.keys(fields).length === 0,
    fields,
  };
}
