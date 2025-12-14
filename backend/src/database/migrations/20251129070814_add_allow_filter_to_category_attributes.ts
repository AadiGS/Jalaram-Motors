import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('category_attributes', (table) => {
    table.boolean('allow_filter').defaultTo(false);
  });
}


export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('category_attributes', (table) => {
    table.dropColumn('allow_filter');
  });
}
