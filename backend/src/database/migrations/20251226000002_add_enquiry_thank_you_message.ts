import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  const hasColumn = await knex.schema.hasColumn('settings', 'enquiry_thank_you_message');
  if (hasColumn) return;
  
  await knex.schema.alterTable('settings', (table) => {
    table.text('enquiry_thank_you_message').defaultTo('Thank you for your enquiry! We will contact you soon.');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('settings', (table) => {
    table.dropColumn('enquiry_thank_you_message');
  });
}
