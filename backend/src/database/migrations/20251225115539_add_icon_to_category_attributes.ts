import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
  await knex.schema.table('category_attributes', (table) => {
    table.string('icon', 100).nullable(); // Icon name (e.g., 'Calendar', 'Gauge', 'Fuel', 'Settings')
  });
}


export async function down(knex: Knex): Promise<void> {
  await knex.schema.table('category_attributes', (table) => {
    table.dropColumn('icon');
  });
}

