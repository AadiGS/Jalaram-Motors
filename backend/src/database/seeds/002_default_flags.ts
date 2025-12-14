import { Knex } from 'knex';

export async function seed(knex: Knex): Promise<void> {
  // Check if flags already exist
  const existingFlags = await knex('flags').count('* as count').first();
  
  if (existingFlags && parseInt(existingFlags.count as string) > 0) {
    console.log('✓ Flags already seeded');
    return;
  }

  // Insert default flags
  await knex('flags').insert([
    {
      key: 'NEW',
      label: 'New',
      description: 'Newly added product',
      priority: 100,
      default_display_duration: 168, // 7 days in hours
      active: true,
    },
    {
      key: 'FEATURED',
      label: 'Featured',
      description: 'Featured product',
      priority: 90,
      default_display_duration: null,
      active: true,
    },
    {
      key: 'COMING_SOON',
      label: 'Coming Soon',
      description: 'Product launching soon',
      priority: 80,
      default_display_duration: null,
      active: true,
    },
    {
      key: 'ON_HOLD',
      label: 'On Hold',
      description: 'Product temporarily on hold',
      priority: 70,
      default_display_duration: null,
      active: true,
    },
    {
      key: 'MAINTENANCE',
      label: 'Under Maintenance',
      description: 'Product under maintenance',
      priority: 60,
      default_display_duration: null,
      active: true,
    },
    {
      key: 'LIMITED_OFFER',
      label: 'Limited Offer',
      description: 'Limited time offer',
      priority: 85,
      default_display_duration: 72, // 3 days
      active: true,
    },
    {
      key: 'SOLD',
      label: 'Sold',
      description: 'Product sold',
      priority: 50,
      default_display_duration: null,
      active: true,
    },
  ]);

  console.log('✓ Default flags seeded');
}

