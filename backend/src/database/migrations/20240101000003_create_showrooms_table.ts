import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('showrooms', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('dealer_id').notNullable().references('id').inTable('dealers').onDelete('CASCADE');
    table.string('name', 255).notNullable();
    table.text('address').nullable();
    table.string('city', 100).nullable();
    table.string('state', 100).nullable();
    table.string('pincode', 20).nullable();
    table.jsonb('contact').nullable();
    table.specificType('configured_enquiry_emails', 'text[]').defaultTo('{}');
    table.boolean('active').defaultTo(true);
    table.timestamps(true, true);
    
    table.index('dealer_id');
    table.index('city');
    table.index('state');
    table.index('active');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('showrooms');
}

