import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatGuestLabel,
  computeTotalPrice,
  filterAndSortTours,
  validateAuthForm,
} from '../../src/utils/tourHelpers.js';
import { enrichedToursData } from '../../src/data.js';

test('formatGuestLabel: склонение числительных (1 турист, 2 туриста, 5 туристов)', () => {
  assert.equal(formatGuestLabel(1), '1 турист');
  assert.equal(formatGuestLabel(2), '2 туриста');
  assert.equal(formatGuestLabel(4), '4 туриста');
  assert.equal(formatGuestLabel(5), '5 туристов');
  assert.equal(formatGuestLabel(11), '11 туристов');
  assert.equal(formatGuestLabel(21), '21 турист');
});

test('computeTotalPrice: клиентский расчёт и зажатие диапазона 1..10', () => {
  assert.equal(computeTotalPrice(50000, 2), 100000);
  assert.equal(computeTotalPrice(50000, 0), 50000);
  assert.equal(computeTotalPrice(50000, -5), 50000);
  assert.equal(computeTotalPrice(50000, 25), 500000);
});

test('filterAndSortTours: проверка полноты каталога (27 туров) и отсутствия мутации', () => {
  const res = filterAndSortTours(enrichedToursData);
  assert.equal(res.length, 27);
  assert.notEqual(res, enrichedToursData);
});

test('filterAndSortTours: регистронезависимый поиск по названию и тегам', () => {
  const byTitle = filterAndSortTours(enrichedToursData, { searchQuery: '  сочи ' });
  assert.equal(byTitle.length, 1);
  assert.equal(byTitle[0].title, 'Сочи');

  const byTag = filterAndSortTours(enrichedToursData, { searchQuery: 'гастрономия' });
  assert.ok(byTag.length >= 4);
});

test('filterAndSortTours: комбинированный фильтр по бюджету, дням и категориям', () => {
  const res = filterAndSortTours(enrichedToursData, {
    budget: 50000,
    days: 5,
    selectedCategories: ['history'],
  });
  assert.ok(res.length > 0);
  for (const t of res) {
    assert.ok(t.price <= 50000);
    assert.ok(t.days <= 5);
    assert.ok(t.types.includes('history'));
  }
});

test('filterAndSortTours: пустой результат при нереалистичном бюджете', () => {
  const res = filterAndSortTours(enrichedToursData, { budget: 5000 });
  assert.deepEqual(res, []);
});

test('filterAndSortTours: сортировка по возрастанию и убыванию цены', () => {
  const asc = filterAndSortTours(enrichedToursData, { sortBy: 'price_asc' });
  assert.ok(asc[0].price <= asc[asc.length - 1].price);
  assert.equal(asc[0].title, 'Выборг');

  const desc = filterAndSortTours(enrichedToursData, { sortBy: 'price_desc' });
  assert.equal(desc[0].title, 'Плато Путорана');
});

test('validateAuthForm: проверка формы входа и регистрации', () => {
  assert.equal(
    validateAuthForm({ mode: 'register', fullName: 'Павел Фисенко', email: 'pavel@sfedu.ru', password: 'pass' }),
    ''
  );
  assert.notEqual(
    validateAuthForm({ mode: 'register', fullName: 'П', email: 'pavel@sfedu.ru', password: 'pass' }),
    ''
  );
  assert.notEqual(
    validateAuthForm({ mode: 'login', email: 'bad-email', password: 'pass' }),
    ''
  );
  assert.notEqual(
    validateAuthForm({ mode: 'login', email: 'pavel@sfedu.ru', password: '12' }),
    ''
  );
});
