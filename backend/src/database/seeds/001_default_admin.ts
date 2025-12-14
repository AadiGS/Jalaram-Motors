import { Knex } from 'knex';
import bcrypt from 'bcryptjs';
import { appConfig } from '../../config/app.config';

export async function seed(knex: Knex): Promise<void> {
  // Check if super admin already exists
  const existingAdmin = await knex('users')
    .where({ email: appConfig.defaultAdmin.email })
    .first();

  if (existingAdmin) {
    console.log('✓ Default super admin already exists');
    return;
  }

  // Hash password
  const passwordHash = await bcrypt.hash(
    appConfig.defaultAdmin.password,
    appConfig.security.bcryptRounds,
  );

  // Insert default super admin
  await knex('users').insert({
    name: 'Super Admin',
    email: appConfig.defaultAdmin.email,
    password_hash: passwordHash,
    role: 'SUPER_ADMIN',
    active: true,
    assigned_branch_ids: [],
  });

  console.log('✓ Default super admin created:');
  console.log(`  Email: ${appConfig.defaultAdmin.email}`);
  console.log(`  Password: ${appConfig.defaultAdmin.password}`);
  console.log('  ⚠️  Please change the password after first login!');
}

