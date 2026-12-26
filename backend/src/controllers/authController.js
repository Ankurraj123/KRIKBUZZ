import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';

const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function signup(req, res, next) {
  try {
    const { email, password, name } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(name || '').trim();
    const rawPassword = String(password || '');

    if (!cleanName || cleanName.length < 2) {
      throw new HttpError(400, 'Name must be at least 2 characters.');
    }
    if (!EMAIL_RX.test(cleanEmail)) {
      throw new HttpError(400, 'A valid email address is required.');
    }
    if (rawPassword.length < 6) {
      throw new HttpError(400, 'Password must be at least 6 characters.');
    }

    const existing = await User.findOne({ email: cleanEmail }).lean();
    if (existing) {
      throw new HttpError(409, 'An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(rawPassword, 10);

    // Security rule: public signup MUST always create 'fan' accounts regardless of request body
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      role: 'fan',
    });

    const token = signToken(user);
    return res.status(201).json({
      token,
      user: user.toPublicJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    const rawPassword = String(password || '');

    if (!cleanEmail || !rawPassword) {
      throw new HttpError(400, 'Email and password are required.');
    }

    const user = await User.findOne({ email: cleanEmail }).select('+passwordHash');
    if (!user) {
      throw new HttpError(401, 'Invalid email or password.');
    }

    const ok = await bcrypt.compare(rawPassword, user.passwordHash);
    if (!ok) {
      throw new HttpError(401, 'Invalid email or password.');
    }

    const token = signToken(user);
    return res.status(200).json({
      token,
      user: user.toPublicJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export async function me(req, res) {
  return res.status(200).json({
    user: req.user.toPublicJSON(),
  });
}
