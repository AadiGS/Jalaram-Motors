import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('oauth_audit', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('oauth_client_id').nullable().references('id').inTable('oauth_clients').onDelete('SET NULL');
    table.enum('action', ['TOKEN_ISSUED', 'TOKEN_REVOKED', 'FAILED_AUTH', 'RATE_LIMIT_EXCEEDED']).notNullable();
    table.string('ip', 45).nullable();
    table.text('user_agent').nullable();
    table.jsonb('metadata').nullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    
    table.index('oauth_client_id');
    table.index('action');
    table.index('created_at');
    table.index('ip');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('oauth_audit');
}

