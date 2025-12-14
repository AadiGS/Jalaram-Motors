import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('marketing_request_logs', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('oauth_client_id').nullable().references('id').inTable('oauth_clients').onDelete('SET NULL');
    table.string('endpoint', 255).notNullable();
    table.jsonb('params').nullable();
    table.integer('response_count').defaultTo(0);
    table.string('ip', 45).nullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    
    table.index('oauth_client_id');
    table.index('endpoint');
    table.index('created_at');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('marketing_request_logs');
}

