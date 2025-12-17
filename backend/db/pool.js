import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Test connection
try {
  const client = await pool.connect();
  console.log('✅ Database connected successfully');
  client.release();
} catch (err) {
  console.error('❌ Database connection error:', err);
  process.exit(1);
}

export default pool;