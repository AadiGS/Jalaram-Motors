import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('oauth_clients', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 255).notNullable();
    table.string('client_id', 255).notNullable().unique();
    table.string('client_secret_hash', 255).notNullable();
    table.enum('client_type', ['CONFIDENTIAL', 'PUBLIC']).notNullable().defaultTo('CONFIDENTIAL');
    table.specificType('grant_types', 'text[]').notNullable().defaultTo('{CLIENT_CREDENTIALS}');
    table.specificType('redirect_uris', 'text[]').defaultTo('{}');
    table.specificType('scopes', 'text[]').notNullable().defaultTo('{}');
    table.integer('rate_limit_per_minute').defaultTo(60);
    table.specificType('allowed_ips', 'text[]').defaultTo('{}');
    table.boolean('active').defaultTo(true);
    table.timestamps(true, true);
    
    table.index('client_id');
    table.index('active');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('oauth_clients');
}

