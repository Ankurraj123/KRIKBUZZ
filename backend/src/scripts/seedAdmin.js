import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/User.js';

/**
 * Secure initial admin setup script.
 * Public /api/auth/signup ALWAYS creates "fan" accounts.
 * Use this script explicitly with environment variables:
 *   ADMIN_EMAIL=admin@krikbuzz.live ADMIN_PASSWORD="StrongPassword#123" npm run seed:admin
 */
async function seedAdmin() {
  const email = (env.adminEmail || process.argv[2] || '').trim().toLowerCase();
  const password = env.adminPassword || process.argv[3] || '';
  const name = env.adminName || 'Krikbuzz Admin';

  if (!email || !password || password.length < 8) {
    console.error(
      'Usage: Set ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) in server/.env (or pass as CLI args).'
    );
    process.exit(1);
  }

  await connectDB(env.mongoUri);
  const passwordHash = await bcrypt.hash(password, 10);

  const user = await User.findOneAndUpdate(
    { email },
    { $set: { name, email, passwordHash, role: 'admin' } },
    { upsert: true, new: true, runValidators: true }
  );

  console.log(`[seed:admin] Admin account ready: ${user.email} (role=${user.role})`);
  await disconnectDB();
}

seedAdmin().catch(async (err) => {
  console.error('[seed:admin] Failed:', err.message);
  await disconnectDB();
  process.exit(1);
});
