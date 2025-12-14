import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('users', (table) => {
    // Add dealer_id for Business Users
    table.uuid('dealer_id').nullable().references('id').inTable('dealers').onDelete('SET NULL');
    
    // Rename assigned_branch_ids to showroom_ids for clarity
    // Note: In PostgreSQL, we'll handle this with raw SQL
  });
  
  // Rename column using raw SQL
  await knex.raw('ALTER TABLE users RENAME COLUMN assigned_branch_ids TO showroom_ids');
  
  // Add index on dealer_id
  await knex.schema.alterTable('users', (table) => {
    table.index('dealer_id');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('users', (table) => {
    table.dropColumn('dealer_id');
  });
  
  // Rename back
  await knex.raw('ALTER TABLE users RENAME COLUMN showroom_ids TO assigned_branch_ids');
}

