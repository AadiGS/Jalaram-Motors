import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  // Create category_attributes table
  await knex.schema.createTable('category_attributes', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('category_id').notNullable().references('id').inTable('categories').onDelete('CASCADE');
    table.string('name', 100).notNullable(); // e.g., "Engine Type", "Seating Capacity"
    table.string('slug', 100).notNullable(); // e.g., "engine-type", "seating-capacity"
    table.enum('data_type', ['text', 'number', 'dropdown', 'boolean', 'date', 'textarea']).notNullable().defaultTo('text');
    table.jsonb('options').nullable(); // For dropdown: ["Option 1", "Option 2"]
    table.boolean('is_required').notNullable().defaultTo(false);
    table.boolean('show_in_listing').notNullable().defaultTo(false); // Only for root category attributes
    table.integer('display_order').notNullable().defaultTo(0);
    table.string('unit', 50).nullable(); // e.g., "km", "liters", "kg"
    table.boolean('active').notNullable().defaultTo(true);
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());

    // Unique constraint: category + slug
    table.unique(['category_id', 'slug']);
    
    // Index for faster queries
    table.index(['category_id', 'active']);
  });

  // Create product_attributes table (stores actual values)
  await knex.schema.createTable('product_attributes', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('product_id').notNullable().references('id').inTable('products').onDelete('CASCADE');
    table.uuid('attribute_id').notNullable().references('id').inTable('category_attributes').onDelete('CASCADE');
    table.text('value').nullable(); // Stored as text, parsed based on data_type
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());

    // Unique constraint: one value per product per attribute
    table.unique(['product_id', 'attribute_id']);
    
    // Index for faster queries
    table.index(['product_id']);
    table.index(['attribute_id']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('product_attributes');
  await knex.schema.dropTableIfExists('category_attributes');
}

