import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('enquiries', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('product_id').notNullable().references('id').inTable('products').onDelete('RESTRICT');
    table.uuid('customer_id').nullable().references('id').inTable('customers').onDelete('SET NULL');
    table.uuid('temp_customer_cache_id').nullable();
    table.string('name', 255).notNullable();
    table.string('phone', 20).notNullable();
    table.string('email', 255).nullable();
    table.text('address').nullable();
    table.string('city', 100).nullable();
    table.string('state', 100).nullable();
    table.string('pincode', 20).nullable();
    table.string('preferred_time_range', 100).nullable();
    table.specificType('preferred_days', 'text[]').nullable();
    table.string('comment', 255).nullable();
    table.uuid('branch_id').nullable().references('id').inTable('showrooms').onDelete('SET NULL');
    table.specificType('notified_to', 'text[]').defaultTo('{}');
    table.enum('status', ['NEW', 'CONTACTED', 'CLOSED']).defaultTo('NEW');
    table.enum('source', ['WEB', 'SOCIAL']).defaultTo('WEB');
    table.string('share_token', 100).nullable();
    table.jsonb('product_snapshot').nullable();
    table.timestamps(true, true);
    
    table.index('product_id');
    table.index('customer_id');
    table.index('branch_id');
    table.index('status');
    table.index('created_at');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('enquiries');
}

