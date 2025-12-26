import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  const hasColumn = await knex.schema.hasColumn('categories', 'emi_not_available');
  
  if (!hasColumn) {
    await knex.schema.alterTable('categories', (table) => {
      table.boolean('emi_not_available').defaultTo(false).notNullable();
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  const hasColumn = await knex.schema.hasColumn('categories', 'emi_not_available');
  
  if (hasColumn) {
    await knex.schema.alterTable('categories', (table) => {
      table.dropColumn('emi_not_available');
    });
  }
}
