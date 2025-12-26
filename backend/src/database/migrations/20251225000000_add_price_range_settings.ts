import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  const hasColumn = await knex.schema.hasColumn('settings', 'price_ranges');
  if (hasColumn) return;
  
  await knex.schema.table('settings', (table) => {
    // Store price ranges as JSON array of objects: [{label: "Under ₹ 5 Lakh", value: 500000}, ...]
    table.text('price_ranges').defaultTo(JSON.stringify([
      { label: "Under ₹ 5 Lakh", value: 500000 },
      { label: "Under ₹ 10 Lakh", value: 1000000 },
      { label: "Under ₹ 20 Lakh", value: 2000000 },
      { label: "Under ₹ 50 Lakh", value: 5000000 },
      { label: "Above ₹ 1 Crore", value: 10000000 }
    ]));
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.table('settings', (table) => {
    table.dropColumn('price_ranges');
  });
}
