import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('audit_logs', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('actor_user_id').nullable().references('id').inTable('users').onDelete('SET NULL');
    table.string('action_type', 100).notNullable();
    table.string('entity_type', 100).notNullable();
    table.uuid('entity_id').nullable();
    table.jsonb('payload').nullable();
    table.string('ip', 45).nullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    
    table.index('actor_user_id');
    table.index('action_type');
    table.index('entity_type');
    table.index('entity_id');
    table.index('created_at');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('audit_logs');
}

