import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('ip_blocks', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('ip_address', 45).notNullable().unique();
    table.timestamp('blocked_until').notNullable();
    table.text('reason').nullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    
    table.index('ip_address');
    table.index('blocked_until');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('ip_blocks');
}

