import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('access_tokens', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('oauth_client_id').notNullable().references('id').inTable('oauth_clients').onDelete('CASCADE');
    table.string('token_hash', 255).notNullable().unique();
    table.specificType('scopes', 'text[]').notNullable().defaultTo('{}');
    table.timestamp('expires_at').notNullable();
    table.boolean('revoked').defaultTo(false);
    table.timestamps(true, true);
    
    table.index('oauth_client_id');
    table.index('token_hash');
    table.index('expires_at');
    table.index('revoked');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('access_tokens');
}

