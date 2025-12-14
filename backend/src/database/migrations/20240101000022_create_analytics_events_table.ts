import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('analytics_events', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.enum('event_type', ['PAGE_VIEW', 'PRODUCT_VIEW', 'ENQUIRY_SUBMIT', 'SHARE_CLICK', 'BANNER_CLICK', 'OTP_SENT', 'OTP_VERIFIED']).notNullable();
    table.uuid('product_id').nullable().references('id').inTable('products').onDelete('SET NULL');
    table.uuid('branch_id').nullable().references('id').inTable('showrooms').onDelete('SET NULL');
    table.string('user_region', 100).nullable();
    table.string('ip', 45).nullable();
    table.text('user_agent').nullable();
    table.jsonb('payload').nullable();
    table.timestamp('timestamp').defaultTo(knex.fn.now());
    
    table.index('event_type');
    table.index('product_id');
    table.index('branch_id');
    table.index('timestamp');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('analytics_events');
}

