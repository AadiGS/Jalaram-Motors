const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'db.jwhqsnvqrkvnppetwnbq.supabase.co',
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'MyDatabase@123',
  database: process.env.DB_NAME || 'postgres',
  ssl: { rejectUnauthorized: false }
});

async function addIconColumn() {
  try {
    await pool.query(`
      ALTER TABLE category_attributes 
      ADD COLUMN IF NOT EXISTS icon VARCHAR(100);
    `);
    
    console.log('✅ Successfully added icon column to category_attributes table');
    
    // Also mark the migration as complete
    await pool.query(`
      INSERT INTO knex_migrations (name, batch, migration_time)
      VALUES ('20251225115539_add_icon_to_category_attributes.ts', 
              (SELECT COALESCE(MAX(batch), 0) + 1 FROM knex_migrations), 
              NOW())
      ON CONFLICT DO NOTHING;
    `);
    
    console.log('✅ Migration marked as complete');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await pool.end();
  }
}

addIconColumn();
