import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('profanity_reports', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('entity_type', 100).notNullable();
    table.uuid('entity_id').notNullable();
    table.enum('content_type', ['TEXT', 'IMAGE']).notNullable();
    table.text('content_excerpt').nullable();
    table.decimal('score', 5, 2).nullable();
    table.enum('flagged_by', ['AUTO', 'USER']).notNullable();
    table.enum('status', ['PENDING', 'APPROVED', 'REJECTED']).defaultTo('PENDING');
    table.timestamps(true, true);
    
    table.index('entity_type');
    table.index('entity_id');
    table.index('status');
    table.index('created_at');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('profanity_reports');
}

