import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('dealers', (table) => {
    table.string('logo_url', 500).nullable();
    table.text('about_us_html').nullable();
    table.string('contact_name', 255).nullable();
    table.text('contact_address').nullable();
    table.string('contact_phone', 50).nullable();
    table.string('contact_email', 255).nullable();
  });
}


export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('dealers', (table) => {
    table.dropColumn('logo_url');
    table.dropColumn('about_us_html');
    table.dropColumn('contact_name');
    table.dropColumn('contact_address');
    table.dropColumn('contact_phone');
    table.dropColumn('contact_email');
  });
}
