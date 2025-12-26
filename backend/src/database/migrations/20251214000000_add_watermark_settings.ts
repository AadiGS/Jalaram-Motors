import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  // Add watermark settings to settings table only if they don't exist
  const hasEnableWatermark = await knex.schema.hasColumn('settings', 'enable_watermark');
  
  if (!hasEnableWatermark) {
    await knex.schema.alterTable('settings', (table) => {
      // Watermark Settings
      table.boolean('enable_watermark').defaultTo(false);
      table.string('watermark_text').defaultTo('Jalaram Motors');
      table.string('watermark_position_horizontal').defaultTo('right'); // left, center, right
      table.string('watermark_position_vertical').defaultTo('bottom'); // top, center, bottom
      table.integer('watermark_opacity').defaultTo(50); // 0-100
      table.string('watermark_color').defaultTo('#ffffff'); // hex color
      table.integer('watermark_font_size').defaultTo(16); // font size in pixels
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('settings', (table) => {
    table.dropColumn('enable_watermark');
    table.dropColumn('watermark_text');
    table.dropColumn('watermark_position_horizontal');
    table.dropColumn('watermark_position_vertical');
    table.dropColumn('watermark_opacity');
    table.dropColumn('watermark_color');
    table.dropColumn('watermark_font_size');
  });
}

