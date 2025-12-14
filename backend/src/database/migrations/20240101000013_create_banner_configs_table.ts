import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('banner_configs', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 255).notNullable();
    table.specificType('branch_selection', 'uuid[]').nullable().comment('NULL means ALL branches');
    table.specificType('media_ids', 'uuid[]').defaultTo('{}');
    table.integer('capacity').defaultTo(5).comment('3-10 images');
    table.integer('wait_seconds_per_image').defaultTo(5);
    table.boolean('rotate_forever').defaultTo(true);
    table.boolean('active').defaultTo(true);
    table.timestamps(true, true);
    
    table.index('active');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('banner_configs');
}

