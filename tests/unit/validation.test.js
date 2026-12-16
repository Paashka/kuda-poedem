import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MIN_GUESTS,
  MAX_GUESTS,
  hashPassword,
  isValidDateString,
  calculateTotalPrice,
  validateRegistration,
  validateBooking,
} from '../../server/lib/validation.js';

test('константы количества туристов: от 1 до 10', () => {
  assert.equal(MIN_GUESTS, 1);
  assert.equal(MAX_GUESTS, 10);
});

test('isValidDateString: корректные и некорректные даты, високосный год', () => {
  assert.equal(isValidDateString('2026-07-15'), true);
  assert.equal(isValidDateString('2028-02-29'), true);
  assert.equal(isValidDateString('2026-02-29'), false);
  assert.equal(isValidDateString('2026-13-01'), false);
  assert.equal(isValidDateString('15.07.2026'), false);
  assert.equal(isValidDateString(''), false);
});

test('calculateTotalPrice: точный расчёт и защита границ', () => {
  assert.equal(calculateTotalPrice(50000, 1), 50000);
  assert.equal(calculateTotalPrice(48000, 3), 144000);
  assert.equal(calculateTotalPrice(35000, 10), 350000);
  assert.throws(() => calculateTotalPrice(50000, 0));
  assert.throws(() => calculateTotalPrice(50000, 11));
  assert.throws(() => calculateTotalPrice(-100, 2));
});

test('hashPassword: SHA-256 детерминирован и не возвращает открытый пароль', () => {
  const h1 = hashPassword('secret123');
  const h2 = hashPassword('secret123');
  const h3 = hashPassword('other123');
  assert.equal(h1.length, 64);
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
  assert.ok(!h1.includes('secret123'));
});

test('validateRegistration: позитивные и негативные сценарии', () => {
  const ok = validateRegistration({
    fullName: '  Фисенко Павел Сергеевич ',
    email: 'USER@Example.RU ',
    password: 'password1',
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.cleanEmail, 'user@example.ru');
  assert.equal(ok.cleanName, 'Фисенко Павел Сергеевич');

  const badName = validateRegistration({ fullName: 'А', email: 'a@b.ru', password: '1234' });
  assert.equal(badName.valid, false);
  assert.ok(badName.fields.fullName);

  const badEmail = validateRegistration({ fullName: 'Иван Иванов', email: 'invalid@', password: '1234' });
  assert.equal(badEmail.valid, false);
  assert.ok(badEmail.fields.email);

  const badPass = validateRegistration({ fullName: 'Иван Иванов', email: 'a@b.ru', password: '123' });
  assert.equal(badPass.valid, false);
  assert.ok(badPass.fields.password);
});

test('validateBooking: защита от прошедших дат и некорректного числа туристов', () => {
  const TODAY = '2026-12-13';
  const okToday = validateBooking(
    { userId: 1, tourId: 3, travelDate: '2026-12-13', guests: 2 },
    TODAY
  );
  assert.equal(okToday.valid, true);

  const okFuture = validateBooking(
    { userId: 1, tourId: 3, travelDate: '2027-01-10', guests: 10 },
    TODAY
  );
  assert.equal(okFuture.valid, true);

  const pastDate = validateBooking(
    { userId: 1, tourId: 3, travelDate: '2026-12-12', guests: 2 },
    TODAY
  );
  assert.equal(pastDate.valid, false);
  assert.ok(pastDate.fields.travelDate);

  const zeroGuests = validateBooking(
    { userId: 1, tourId: 3, travelDate: '2026-12-20', guests: 0 },
    TODAY
  );
  assert.equal(zeroGuests.valid, false);
  assert.ok(zeroGuests.fields.guests);

  const tooManyGuests = validateBooking(
    { userId: 1, tourId: 3, travelDate: '2026-12-20', guests: 15 },
    TODAY
  );
  assert.equal(tooManyGuests.valid, false);
  assert.ok(tooManyGuests.fields.guests);

  const noUser = validateBooking(
    { userId: null, tourId: 3, travelDate: '2026-12-20', guests: 2 },
    TODAY
  );
  assert.equal(noUser.valid, false);
  assert.ok(noUser.fields.userId);
});
