import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  // Create testimonials table
  await knex.schema.createTable('testimonials', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('customer_name').notNullable();
    table.text('testimonial_text').notNullable();
    table.string('customer_image_url');
    table.integer('display_order').defaultTo(0);
    table.boolean('active').defaultTo(true);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });

  // Add testimonial settings to settings table
  await knex.schema.alterTable('settings', (table) => {
    table.boolean('enable_testimonials').defaultTo(false);
    table.integer('testimonial_delay_seconds').defaultTo(5);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('testimonials');
  
  await knex.schema.alterTable('settings', (table) => {
    table.dropColumn('enable_testimonials');
    table.dropColumn('testimonial_delay_seconds');
  });
}
