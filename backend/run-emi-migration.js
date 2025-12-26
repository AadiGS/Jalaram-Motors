const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  host: 'db.jwhqsnvqrkvnppetwnbq.supabase.co',
  port: 5432,
  database: 'postgres',
  user: 'postgres',
  password: 'MyDatabase@123',
  ssl: { rejectUnauthorized: false }
});

async function runMigration() {
  const client = await pool.connect();
  try {
    const sqlPath = path.join(__dirname, 'src/migrations/add-emi-tables.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    console.log('Running EMI tables migration...');
    await client.query(sql);
    console.log('✓ EMI tables migration completed successfully!');
  } catch (error) {
    console.error('✗ Migration failed:', error.message);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

runMigration();
