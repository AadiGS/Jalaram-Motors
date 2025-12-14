import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('users', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 255).notNullable();
    table.string('email', 255).notNullable().unique();
    table.string('password_hash', 255).notNullable();
    table.enum('role', ['SUPER_ADMIN', 'BUSINESS_USER', 'BRANCH_USER']).notNullable();
    table.specificType('assigned_branch_ids', 'uuid[]').defaultTo('{}');
    table.uuid('organization_id').nullable();
    table.boolean('active').defaultTo(true);
    table.timestamp('last_login_at').nullable();
    table.timestamps(true, true);
    
    table.index('email');
    table.index('role');
    table.index('active');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('users');
}

