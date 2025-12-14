import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('product_flags', (table) => {
    // Drop the old flag_name column
    table.dropColumn('flag_name');
    
    // Add foreign key reference to flags table
    table.uuid('flag_id').references('id').inTable('flags').onDelete('CASCADE');
    
    // Add index for better performance
    table.index('flag_id');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('product_flags', (table) => {
    // Remove the foreign key and index
    table.dropIndex('flag_id');
    table.dropColumn('flag_id');
    
    // Add back the flag_name column
    table.string('flag_name').notNullable();
  });
}
