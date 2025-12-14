import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('media', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('product_id').nullable().references('id').inTable('products').onDelete('CASCADE');
    table.uuid('branch_id').nullable().references('id').inTable('showrooms').onDelete('SET NULL').comment('For proud-buyer images');
    table.enum('type', ['IMAGE', 'VIDEO']).notNullable();
    table.string('url', 1000).notNullable();
    table.string('storage_key', 500).nullable();
    table.string('caption', 500).nullable();
    table.string('alt_text', 500).nullable();
    table.boolean('is_primary').defaultTo(false);
    table.integer('order_index').defaultTo(0);
    table.jsonb('metadata').nullable().comment('size, dimensions, duration');
    table.uuid('uploaded_by').nullable().references('id').inTable('users').onDelete('SET NULL');
    table.timestamps(true, true);
    
    table.index('product_id');
    table.index('branch_id');
    table.index('type');
    table.index('is_primary');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('media');
}

