import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  const hasColumn = await knex.schema.hasColumn('emi_bank_configs', 'charge_type');
  if (hasColumn) return;
  
  await knex.schema.alterTable('emi_bank_configs', (table) => {
    table.enum('charge_type', ['flat', 'percentage']).defaultTo('flat').notNullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('emi_bank_configs', (table) => {
    table.dropColumn('charge_type');
  });
}
