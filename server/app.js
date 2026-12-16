import express from 'express';
import cors from 'cors';
import zlib from 'zlib';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import pool from './db.js';
import {
  hashPassword,
  validateRegistration,
  validateBooking,
  calculateTotalPrice,
} from './lib/validation.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp(dbPool = pool) {
  const app = express();
  app.disable('x-powered-by');

  // Security headers
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Built-in gzip/brotli compression for JSON and text assets
  app.use((req, res, next) => {
    const accept = req.headers['accept-encoding'] || '';
    const origJson = res.json.bind(res);
    res.json = (body) => {
      const payload = Buffer.from(JSON.stringify(body), 'utf-8');
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      if (payload.length > 512 && accept.includes('gzip')) {
        res.setHeader('Content-Encoding', 'gzip');
        return res.send(zlib.gzipSync(payload));
      }
      return res.send(payload);
    };
    next();
  });

  app.use(cors());
  app.use(express.json());

  // GET /api/tours
  app.get('/api/tours', async (req, res) => {
    try {
      const { budget, days, types, search, sort } = req.query;
      let sql =
        'SELECT id, title, image, tags_text AS "tagsText", types, description, details, days, price FROM tours WHERE 1=1';
      const values = [];
      let idx = 1;

      if (budget && !isNaN(parseFloat(budget)) && parseFloat(budget) > 0) {
        sql += ` AND price <= $${idx++}`;
        values.push(parseFloat(budget));
      }
      if (days && !isNaN(parseFloat(days)) && parseFloat(days) > 0) {
        sql += ` AND days <= $${idx++}`;
        values.push(parseFloat(days));
      }
      if (types) {
        const selectedTypes = types.split(',').filter(Boolean);
        if (selectedTypes.length > 0) {
          sql += ` AND types && $${idx++}::text[]`;
          values.push(selectedTypes);
        }
      }
      if (search && search.trim()) {
        sql += ` AND (LOWER(title) LIKE $${idx} OR LOWER(description) LIKE $${idx} OR LOWER(tags_text) LIKE $${idx})`;
        values.push(`%${search.trim().toLowerCase()}%`);
        idx++;
      }

      const sortMap = {
        price_asc: 'price ASC',
        price_desc: 'price DESC',
        days_asc: 'days ASC',
      };
      sql += ` ORDER BY ${sortMap[sort] || 'id ASC'}`;

      const result = await dbPool.query(sql, values);
      res.setHeader('Cache-Control', 'public, max-age=60');
      res.json(result.rows);
    } catch (error) {
      res.status(500).json({ error: 'Ошибка сервера при получении туров' });
    }
  });

  // POST /api/auth/register
  app.post('/api/auth/register', async (req, res) => {
    try {
      const check = validateRegistration(req.body || {});
      if (!check.valid) {
        return res.status(422).json({ error: 'Проверьте корректность полей', fields: check.fields });
      }
      const exists = await dbPool.query('SELECT id FROM users WHERE email = $1', [check.cleanEmail]);
      if (exists.rows.length > 0) {
        return res.status(409).json({
          error: 'Пользователь с таким Email уже зарегистрирован',
          fields: { email: 'Email уже занят' },
        });
      }
      const role = check.cleanEmail === 'admin@kudapoedem.ru' ? 'admin' : 'client';
      const result = await dbPool.query(
        `INSERT INTO users (full_name, email, password_hash, role)
         VALUES ($1, $2, $3, $4)
         RETURNING id, full_name AS "fullName", email, role`,
        [check.cleanName, check.cleanEmail, hashPassword(req.body.password), role]
      );
      res.status(201).json({ user: result.rows[0] });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка сервера при регистрации' });
    }
  });

  // POST /api/auth/login
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body || {};
      if (!email || !password) {
        return res.status(400).json({ error: 'Введите email и пароль' });
      }
      const cleanEmail = String(email).trim().toLowerCase();
      const result = await dbPool.query(
        'SELECT id, full_name AS "fullName", email, role, password_hash FROM users WHERE email = $1',
        [cleanEmail]
      );
      if (result.rows.length === 0 || result.rows[0].password_hash !== hashPassword(password)) {
        return res.status(401).json({ error: 'Неверный Email или пароль' });
      }
      const { password_hash, ...user } = result.rows[0];
      res.json({ user });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка сервера при входе' });
    }
  });

  // GET /api/users/:id/favorites
  app.get('/api/users/:id/favorites', async (req, res) => {
    try {
      const userId = Number(req.params.id);
      const result = await dbPool.query(
        'SELECT tour_id FROM favorites WHERE user_id = $1 ORDER BY created_at DESC',
        [userId]
      );
      res.json(result.rows.map((r) => r.tour_id));
    } catch (error) {
      res.status(500).json({ error: 'Ошибка загрузки избранного' });
    }
  });

  // POST /api/users/:id/favorites/toggle
  app.post('/api/users/:id/favorites/toggle', async (req, res) => {
    try {
      const userId = Number(req.params.id);
      const tourId = Number(req.body.tourId);
      const check = await dbPool.query(
        'SELECT 1 FROM favorites WHERE user_id = $1 AND tour_id = $2',
        [userId, tourId]
      );
      if (check.rows.length > 0) {
        await dbPool.query('DELETE FROM favorites WHERE user_id = $1 AND tour_id = $2', [userId, tourId]);
      } else {
        await dbPool.query('INSERT INTO favorites (user_id, tour_id) VALUES ($1, $2)', [userId, tourId]);
      }
      const updated = await dbPool.query(
        'SELECT tour_id FROM favorites WHERE user_id = $1 ORDER BY created_at DESC',
        [userId]
      );
      res.json(updated.rows.map((r) => r.tour_id));
    } catch (error) {
      res.status(500).json({ error: 'Ошибка обновления избранного' });
    }
  });

  // GET /api/users/:id/bookings
  app.get('/api/users/:id/bookings', async (req, res) => {
    try {
      const userId = Number(req.params.id);
      const result = await dbPool.query(
        `SELECT b.id, b.tour_id AS "tourId", b.travel_date AS "travelDate", b.guests,
                b.total_price AS "totalPrice", b.comment, b.status, b.created_at AS "createdAt",
                t.title AS "tourTitle", t.image AS "tourImage", t.days AS "tourDays"
         FROM bookings b
         JOIN tours t ON t.id = b.tour_id
         WHERE b.user_id = $1
         ORDER BY b.created_at DESC`,
        [userId]
      );
      res.json(result.rows);
    } catch (error) {
      res.status(500).json({ error: 'Ошибка загрузки поездок' });
    }
  });

  // POST /api/bookings (with server-side validation and price recalculation)
  app.post('/api/bookings', async (req, res) => {
    try {
      const check = validateBooking(req.body || {});
      if (!check.valid) {
        return res.status(422).json({ error: 'Ошибка валидации заявки', fields: check.fields });
      }
      const { userId, tourId, travelDate, guests, comment } = req.body;
      const tourRes = await dbPool.query('SELECT id, price FROM tours WHERE id = $1', [Number(tourId)]);
      if (tourRes.rows.length === 0) {
        return res.status(404).json({ error: 'Указанный тур не найден', fields: { tourId: 'Тур не существует' } });
      }
      const exactTotalPrice = calculateTotalPrice(tourRes.rows[0].price, Number(guests));

      const ins = await dbPool.query(
        `INSERT INTO bookings (user_id, tour_id, travel_date, guests, total_price, comment)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, total_price AS "totalPrice", status`,
        [Number(userId), Number(tourId), travelDate, Number(guests), exactTotalPrice, comment || '']
      );
      res.status(201).json(ins.rows[0]);
    } catch (error) {
      res.status(500).json({ error: 'Не удалось оформить бронирование' });
    }
  });

  // DELETE /api/bookings/:id
  app.delete('/api/bookings/:id', async (req, res) => {
    try {
      const bookingId = Number(req.params.id);
      const userId = req.query.userId ? Number(req.query.userId) : null;
      let del;
      if (userId) {
        del = await dbPool.query('DELETE FROM bookings WHERE id = $1 AND user_id = $2 RETURNING id', [bookingId, userId]);
      } else {
        del = await dbPool.query('DELETE FROM bookings WHERE id = $1 RETURNING id', [bookingId]);
      }
      if (del.rows.length === 0) {
        return res.status(404).json({ error: 'Бронирование не найдено' });
      }
      res.status(204).end();
    } catch (error) {
      res.status(500).json({ error: 'Не удалось отменить заявку' });
    }
  });

  // Serve built SPA static files if dist exists
  const distPath = path.resolve(__dirname, '../dist');
  if (fs.existsSync(distPath)) {
    app.use(
      '/assets',
      express.static(path.join(distPath, 'assets'), {
        maxAge: '1y',
        immutable: true,
      })
    );
    app.use(
      express.static(distPath, {
        maxAge: '1d',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  return app;
}
