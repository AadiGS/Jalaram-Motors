import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('settings', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    
    // Site branding
    table.string('site_name', 255).defaultTo('Catalog Site');
    table.string('company_logo_url', 500).nullable();
    
    // Carousel settings
    table.boolean('carousel_enabled').defaultTo(false);
    table.integer('carousel_delay_seconds').defaultTo(5);
    
    // Footer settings
    table.text('copyright_text').defaultTo('© {YEAR} {SITE_NAME}. All rights reserved.');
    table.string('site_provider_name', 255).nullable();
    table.string('site_provider_logo_url', 500).nullable();
    table.jsonb('site_provider_contact').nullable().comment('JSON: {phone, email, website}');
    
    // Default dealer
    table.uuid('default_dealer_id').nullable().references('id').inTable('dealers').onDelete('SET NULL');
    
    // Timestamps
    table.timestamps(true, true);
  });

  // Insert default settings row
  await knex('settings').insert({
    site_name: 'Catalog Site',
    carousel_enabled: false,
    carousel_delay_seconds: 5,
    copyright_text: '© {YEAR} {SITE_NAME}. All rights reserved.',
  });
}


export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('settings');
}

