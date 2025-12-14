import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  // Add products_per_page and likes settings to settings table
  await knex.schema.alterTable('settings', (table) => {
    table.integer('products_per_page').defaultTo(15);
    table.boolean('enable_product_likes').defaultTo(false);
  });

  // Add likes_count column to products table
  await knex.schema.alterTable('products', (table) => {
    table.integer('likes_count').defaultTo(0);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('settings', (table) => {
    table.dropColumn('products_per_page');
    table.dropColumn('enable_product_likes');
  });

  await knex.schema.alterTable('products', (table) => {
    table.dropColumn('likes_count');
  });
}
