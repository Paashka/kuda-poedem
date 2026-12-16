import pg from 'pg';

const { Pool } = pg;

const pool = new Pool({
  user: process.env.PGUSER || 'postgres',
  host: process.env.PGHOST || '127.0.0.1',
  database: process.env.PGDATABASE || 'postgres',
  password: process.env.PGPASSWORD || '12344321',
  port: Number(process.env.PGPORT) || 5432,
});

export default pool;
