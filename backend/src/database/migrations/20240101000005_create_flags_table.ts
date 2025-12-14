import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('flags', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('key', 100).notNullable().unique();
    table.string('label', 255).notNullable();
    table.text('description').nullable();
    table.integer('priority').defaultTo(0);
    table.integer('default_display_duration').nullable().comment('Duration in hours');
    table.boolean('active').defaultTo(true);
    table.timestamps(true, true);
    
    table.index('key');
    table.index('priority');
    table.index('active');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('flags');
}

