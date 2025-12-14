import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  // Add welcome popup and SMTP settings to settings table
  await knex.schema.alterTable('settings', (table) => {
    // Welcome Popup Settings
    table.boolean('enable_welcome_popup').defaultTo(false);
    table.string('welcome_popup_image_url');
    
    // Enquiry/SMTP Settings
    table.boolean('enable_enquiry').defaultTo(false);
    table.string('smtp_host');
    table.integer('smtp_port');
    table.boolean('smtp_secure').defaultTo(true);
    table.string('smtp_user');
    table.string('smtp_password');
    table.string('smtp_from_email');
    table.string('smtp_from_name');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('settings', (table) => {
    table.dropColumn('enable_welcome_popup');
    table.dropColumn('welcome_popup_image_url');
    table.dropColumn('enable_enquiry');
    table.dropColumn('smtp_host');
    table.dropColumn('smtp_port');
    table.dropColumn('smtp_secure');
    table.dropColumn('smtp_user');
    table.dropColumn('smtp_password');
    table.dropColumn('smtp_from_email');
    table.dropColumn('smtp_from_name');
  });
}
