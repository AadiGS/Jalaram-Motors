import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  const hasTable = await knex.schema.hasTable('admin_users');
  if (hasTable) return;
  
  await knex.schema.createTable('admin_users', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('email', 255).notNullable().unique().comment('Used as login ID');
    table.string('password_hash', 255).notNullable().comment('Encrypted password');
    table.string('name', 255).notNullable();
    table.string('phone', 20).notNullable();
    table.enum('role', ['ADMIN', 'USER']).notNullable().defaultTo('USER');
    table.boolean('active').notNullable().defaultTo(true);
    table.timestamp('last_login_at').nullable();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());
    
    table.index('email');
    table.index('role');
    table.index('active');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('admin_users');
}

