import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  const hasColumn = await knex.schema.hasColumn('products', 'emi_not_available');
  
  if (!hasColumn) {
    await knex.schema.alterTable('products', (table) => {
      table.boolean('emi_not_available').defaultTo(false).notNullable();
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  const hasColumn = await knex.schema.hasColumn('products', 'emi_not_available');
  
  if (hasColumn) {
    await knex.schema.alterTable('products', (table) => {
      table.dropColumn('emi_not_available');
    });
  }
}
