import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('otp_verifications', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('customer_temp_id').nullable();
    table.string('phone', 20).notNullable();
    table.string('email', 255).nullable();
    table.string('otp_code_hash', 255).notNullable();
    table.timestamp('expires_at').notNullable();
    table.boolean('verified').defaultTo(false);
    table.integer('attempts').defaultTo(0);
    table.timestamps(true, true);
    
    table.index('phone');
    table.index('email');
    table.index('expires_at');
    table.index('verified');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('otp_verifications');
}

