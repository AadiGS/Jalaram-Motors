import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('attribute_definitions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('category_id').notNullable().references('id').inTable('categories').onDelete('CASCADE');
    table.string('name', 255).notNullable();
    table.string('key', 255).notNullable();
    table.enum('data_type', ['STRING', 'NUMBER', 'BOOLEAN', 'ENUM', 'DATE', 'RICH_TEXT', 'MEDIA', 'LIST']).notNullable();
    table.jsonb('options').nullable().comment('For ENUM/LIST types');
    table.boolean('required').defaultTo(false);
    table.boolean('visible_in_listing').defaultTo(false);
    table.boolean('visible_in_detail').defaultTo(true);
    table.boolean('filterable').defaultTo(false);
    table.boolean('sortable').defaultTo(false);
    table.integer('sort_order').defaultTo(0);
    table.timestamps(true, true);
    
    table.unique(['category_id', 'key']);
    table.index('category_id');
    table.index('data_type');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('attribute_definitions');
}

