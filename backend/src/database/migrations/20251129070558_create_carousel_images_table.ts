import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('carousel_images', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('image_url', 500).notNullable();
    table.integer('display_order').defaultTo(0);
    table.boolean('active').defaultTo(true);
    table.string('link_url', 500).nullable();
    table.string('alt_text', 255).nullable();
    table.timestamps(true, true);
    
    table.index('active');
    table.index('display_order');
  });
}


export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('carousel_images');
}
