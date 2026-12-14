
import bcrypt from 'bcryptjs';
import { pool } from '../src/config/db.js';

const admins = [
  {
    email: 'rumit.mandal@flowdesk.com',
    password: process.env.RUMIT_ADMIN_PASSWORD
  },
  {
    email: 'prashant.mishra@flowdesk.com',
    password: process.env.PRASHANT_ADMIN_PASSWORD
  },
  {
    email: 'neelraj.neharkar@flowdesk.com',
    password: process.env.NEELRAJ_ADMIN_PASSWORD
  },
  {
    email: 'dhairya.yawalkar@flowdesk.com',
    password: process.env.DHAIRYA_ADMIN_PASSWORD
  }
];

try {
  if (admins.some(admin => !admin.password)) {
    throw new Error('One or more admin passwords are missing from .env');
  }

  await pool.query('BEGIN');

  for (const admin of admins) {
    const existing = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [admin.email]
    );

    if (existing.rowCount) {
      throw new Error(`Account already exists: ${admin.email}`);
    }

    const passwordHash = await bcrypt.hash(admin.password, 12);

    await pool.query(
      `INSERT INTO users (email, password_hash, role)
       VALUES ($1, $2, 'admin')`,
      [admin.email, passwordHash]
    );

    console.log(`Created admin: ${admin.email}`);
  }

  await pool.query('COMMIT');
  console.log('All four admin accounts created successfully.');
} catch (error) {
  await pool.query('ROLLBACK');
  console.error('Admin creation failed:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
