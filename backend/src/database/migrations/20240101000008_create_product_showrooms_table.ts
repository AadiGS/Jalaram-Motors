import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('product_showrooms', (table) => {
    table.uuid('product_id').notNullable().references('id').inTable('products').onDelete('CASCADE');
    table.uuid('showroom_id').notNullable().references('id').inTable('showrooms').onDelete('CASCADE');
    table.timestamps(true, true);
    
    table.primary(['product_id', 'showroom_id']);
    table.index('product_id');
    table.index('showroom_id');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('product_showrooms');
}

