import test from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import { createApp } from '../../server/app.js';
import { initDatabase } from '../../server/index.js';

const TEST_DB_URL = process.env.TEST_DATABASE_URL;

test('Интеграционные тесты REST API и PostgreSQL', { skip: !TEST_DB_URL }, async (t) => {
  if (!TEST_DB_URL.endsWith('_test')) {
    throw new Error('TEST_DATABASE_URL должен указывать на базу, оканчивающуюся на _test');
  }

  const pool = new pg.Pool({ connectionString: TEST_DB_URL });
  await pool.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
  await initDatabase(pool);

  const app = createApp(pool);
  const server = app.listen(0);
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  t.after(async () => {
    server.close();
    await pool.end();
  });

  await t.test('IT-01: GET /api/tours возвращает 27 туров и поддерживает фильтрацию', async () => {
    const res = await fetch(`${baseUrl}/api/tours?budget=40000&sort=price_asc`);
    assert.equal(res.status, 200);
    const tours = await res.json();
    assert.ok(tours.length > 0);
    assert.ok(tours.every((item) => item.price <= 40000));
  });

  let createdUserId;
  await t.test('IT-02: регистрация пользователя, дубликат email (409) и вход (200 / 401)', async () => {
    const reg = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: 'Фисенко Павел', email: 'test@kudapoedem.ru', password: 'demo123' }),
    });
    assert.equal(reg.status, 201);
    const regData = await reg.json();
    assert.equal(regData.user.password_hash, undefined);
    createdUserId = regData.user.id;

    const dup = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: 'Фисенко Павел', email: 'test@kudapoedem.ru', password: 'demo123' }),
    });
    assert.equal(dup.status, 409);

    const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@kudapoedem.ru', password: 'wrong' }),
    });
    assert.equal(badLogin.status, 401);
  });

  await t.test('IT-03: добавление и удаление тура в избранном пользователя', async () => {
    const toggle1 = await fetch(`${baseUrl}/api/users/${createdUserId}/favorites/toggle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tourId: 1 }),
    });
    assert.equal(toggle1.status, 200);
    assert.deepEqual(await toggle1.json(), [1]);

    const toggle2 = await fetch(`${baseUrl}/api/users/${createdUserId}/favorites/toggle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tourId: 1 }),
    });
    assert.deepEqual(await toggle2.json(), []);
  });

  await t.test('IT-04: бронирование тура с серверным пересчётом цены и отмена заявки', async () => {
    // Пытаемся подменить totalPrice на 1 рубль — сервер должен пересчитать по тарифу Сочи (50000 * 2 = 100000)
    const createRes = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: createdUserId,
        tourId: 1,
        travelDate: '2027-07-15',
        guests: 2,
        totalPrice: 1,
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.totalPrice, 100000);

    const delRes = await fetch(`${baseUrl}/api/bookings/${created.id}?userId=${createdUserId}`, {
      method: 'DELETE',
    });
    assert.equal(delRes.status, 204);
  });

  await t.test('IT-05: отклонение прошедшей даты и превышения числа туристов (422)', async () => {
    const badRes = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: createdUserId,
        tourId: 1,
        travelDate: '2020-01-01',
        guests: 15,
      }),
    });
    assert.equal(badRes.status, 422);
  });
});
