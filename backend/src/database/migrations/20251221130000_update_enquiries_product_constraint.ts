import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  // Drop existing foreign key constraint
  await knex.raw(`
    ALTER TABLE enquiries 
    DROP CONSTRAINT IF EXISTS enquiries_product_id_foreign;
  `);

  // Add new constraint with SET NULL on delete
  await knex.raw(`
    ALTER TABLE enquiries 
    ADD CONSTRAINT enquiries_product_id_foreign 
    FOREIGN KEY (product_id) 
    REFERENCES products(id) 
    ON DELETE SET NULL;
  `);

  // Add product_meta column to store product details when product is deleted
  const hasProductMeta = await knex.schema.hasColumn('enquiries', 'product_meta');
  
  if (!hasProductMeta) {
    await knex.schema.alterTable('enquiries', (table) => {
      table.jsonb('product_meta').nullable().comment('Stores product details (title, price, category) when product is deleted');
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  // Drop the SET NULL constraint
  await knex.raw(`
    ALTER TABLE enquiries 
    DROP CONSTRAINT IF EXISTS enquiries_product_id_foreign;
  `);

  // Add back RESTRICT constraint
  await knex.raw(`
    ALTER TABLE enquiries 
    ADD CONSTRAINT enquiries_product_id_foreign 
    FOREIGN KEY (product_id) 
    REFERENCES products(id) 
    ON DELETE RESTRICT;
  `);

  // Drop product_meta column
  await knex.schema.alterTable('enquiries', (table) => {
    table.dropColumn('product_meta');
  });
}

