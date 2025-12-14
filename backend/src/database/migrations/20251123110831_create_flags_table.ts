import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('flags', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('name').notNullable().unique(); // e.g., 'Coming Soon', 'New', 'Hot Deal'
    table.string('slug').notNullable().unique();
    table.string('color').defaultTo('#3B82F6'); // Default blue color
    table.string('icon').nullable(); // Optional icon name or emoji
    table.integer('display_order').defaultTo(0);
    table.boolean('active').defaultTo(true);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });

  // Insert default flags
  await knex('flags').insert([
    { name: 'Coming Soon', slug: 'coming-soon', color: '#8B5CF6', icon: '🔜', display_order: 1 },
    { name: 'New Arrival', slug: 'new-arrival', color: '#10B981', icon: '✨', display_order: 2 },
    { name: 'Hot Deal', slug: 'hot-deal', color: '#EF4444', icon: '🔥', display_order: 3 },
    { name: 'Limited Stock', slug: 'limited-stock', color: '#F59E0B', icon: '⚠️', display_order: 4 },
    { name: 'Best Seller', slug: 'best-seller', color: '#3B82F6', icon: '⭐', display_order: 5 },
    { name: 'Sale', slug: 'sale', color: '#EC4899', icon: '💰', display_order: 6 },
  ]);
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable('flags');
}

