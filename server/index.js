import pool from './db.js';
import { toursData } from '../src/data.js';
import { createApp } from './app.js';
import { pathToFileURL } from 'url';

const PORT = Number(process.env.PORT) || 3001;

export async function initDatabase(dbPool = pool) {
  await dbPool.query(`
    CREATE TABLE IF NOT EXISTS tours (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      image TEXT,
      tags_text VARCHAR(255),
      types TEXT[],
      description TEXT,
      details TEXT,
      days INTEGER DEFAULT 3 CHECK (days >= 1 AND days <= 30),
      price INTEGER DEFAULT 30000 CHECK (price > 0)
    );
  `);

  await dbPool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      full_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(32) DEFAULT 'client',
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  await dbPool.query(`
    CREATE TABLE IF NOT EXISTS favorites (
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      tour_id INTEGER REFERENCES tours(id) ON DELETE CASCADE,
      created_at TIMESTAMP DEFAULT NOW(),
      PRIMARY KEY (user_id, tour_id)
    );
  `);

  await dbPool.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      tour_id INTEGER REFERENCES tours(id) ON DELETE CASCADE,
      travel_date VARCHAR(32) NOT NULL,
      guests INTEGER DEFAULT 1 CHECK (guests >= 1 AND guests <= 10),
      total_price INTEGER NOT NULL CHECK (total_price > 0),
      comment TEXT,
      status VARCHAR(64) DEFAULT 'Подтверждена',
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  const countRes = await dbPool.query('SELECT COUNT(*)::int AS cnt FROM tours');
  if (countRes.rows[0].cnt === 0) {
    for (const t of toursData) {
      await dbPool.query(
        `INSERT INTO tours (title, image, tags_text, types, description, details, days, price)
         VALUES ($1, $2, $3, $4::text[], $5, $6, $7, $8)`,
        [t.title, t.image, t.tagsText, t.types, t.description, t.details, t.days, t.price]
      );
    }
  }
}

const isEntryPoint =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isEntryPoint) {
  const app = createApp(pool);

  initDatabase()
    .then(() => {
      const server = app.listen(PORT, () => {
        console.log(`Сервер «Куда поедем?» запущен на http://localhost:${PORT}`);
      });
      const shutdown = () => {
        server.close(() => {
          pool.end().then(() => process.exit(0));
        });
      };
      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);
    })
    .catch((err) => {
      console.error('Ошибка инициализации БД:', err.message);
    });
}
