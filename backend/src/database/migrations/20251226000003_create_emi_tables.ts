import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  // Check if tables already exist
  const hasEmiSettings = await knex.schema.hasTable('emi_settings');
  const hasEmiBanks = await knex.schema.hasTable('emi_banks');
  const hasEmiBankConfigs = await knex.schema.hasTable('emi_bank_configs');
  
  // Create emi_settings table
  if (!hasEmiSettings) {
    await knex.schema.createTable('emi_settings', (table) => {
      table.increments('id').primary();
      table.boolean('is_enabled').defaultTo(false).notNullable();
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
    });

    // Insert default settings
    await knex('emi_settings').insert({
      is_enabled: false,
    });
  }

  // Create emi_banks table
  if (!hasEmiBanks) {
    await knex.schema.createTable('emi_banks', (table) => {
      table.increments('id').primary();
      table.string('name', 100).notNullable();
      table.boolean('is_active').defaultTo(true).notNullable();
      table.integer('sort_order').defaultTo(0).notNullable();
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
    });
  }

  // Create emi_bank_configs table
  if (!hasEmiBankConfigs) {
    await knex.schema.createTable('emi_bank_configs', (table) => {
      table.increments('id').primary();
      table.integer('bank_id').unsigned().notNullable().references('id').inTable('emi_banks').onDelete('CASCADE');
      table.integer('months').notNullable();
      table.decimal('interest_rate', 5, 2).notNullable(); // Annual interest rate
      table.decimal('one_time_charge', 10, 2).defaultTo(0).notNullable();
      table.boolean('is_active').defaultTo(true).notNullable();
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
      
      // Unique constraint: one config per bank per month
      table.unique(['bank_id', 'months']);
    });
  }

  // Create indexes if they don't exist
  if (!hasEmiBanks) {
    await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_emi_banks_active ON emi_banks(is_active)');
  }
  if (!hasEmiBankConfigs) {
    await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_emi_bank_configs_bank ON emi_bank_configs(bank_id)');
    await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_emi_bank_configs_active ON emi_bank_configs(is_active)');
  }
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('emi_bank_configs');
  await knex.schema.dropTableIfExists('emi_banks');
  await knex.schema.dropTableIfExists('emi_settings');
}
