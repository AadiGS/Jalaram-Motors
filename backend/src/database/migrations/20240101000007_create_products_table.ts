import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('products', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('category_id').notNullable().references('id').inTable('categories').onDelete('RESTRICT');
    table.uuid('dealer_id').notNullable().references('id').inTable('dealers').onDelete('RESTRICT');
    table.string('title', 500).notNullable();
    table.string('sku', 100).nullable().unique();
    table.decimal('price', 15, 2).nullable();
    table.text('short_description').nullable();
    table.text('long_description').nullable();
    table.boolean('active').defaultTo(true);
    table.enum('visibility', ['public', 'private']).defaultTo('public');
    table.enum('inventory_type', ['SINGLE', 'QUANTITY', 'INFINITE']).notNullable().defaultTo('SINGLE');
    table.integer('quantity').nullable();
    table.boolean('sold').defaultTo(false);
    table.timestamp('launch_date').nullable();
    table.timestamp('available_from').nullable();
    table.timestamp('available_until').nullable();
    table.boolean('hide_until_launch').defaultTo(false);
    table.jsonb('attributes').defaultTo('{}');
    table.jsonb('lifecycle_flags').defaultTo('[]');
    table.timestamp('archive_at').nullable();
    table.boolean('on_hold').defaultTo(false);
    table.timestamp('on_hold_until').nullable();
    table.text('on_hold_reason').nullable();
    table.integer('display_priority').defaultTo(0);
    table.timestamps(true, true);
    
    table.index('category_id');
    table.index('dealer_id');
    table.index('sku');
    table.index('active');
    table.index('visibility');
    table.index('inventory_type');
    table.index('sold');
    table.index('launch_date');
    table.index('available_until');
    table.index('on_hold');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('products');
}

