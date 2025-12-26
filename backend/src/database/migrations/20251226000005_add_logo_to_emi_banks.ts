import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  const hasColumn = await knex.schema.hasColumn('emi_banks', 'logo_url');
  if (hasColumn) return;
  
  await knex.schema.alterTable('emi_banks', (table) => {
    table.text('logo_url').nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('emi_banks', (table) => {
    table.dropColumn('logo_url');
  });
}
