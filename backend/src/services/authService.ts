import argon2 from 'argon2';
import { query } from '../config/database';
import { HttpError } from '../middleware/errorHandler';
import { AuthUser } from '../middleware/auth';
import { sanitizePlainText } from '../utils/sanitize';

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: 'user' | 'admin';
  created_at: Date;
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthUser> {
  const cleanName = sanitizePlainText(input.name);
  const cleanEmail = input.email.trim().toLowerCase();

  const existing = await query<{ id: string }>(
    'SELECT id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1',
    [cleanEmail]
  );
  if (existing.rows.length > 0) {
    throw new HttpError(409, 'Email sudah terdaftar. Silakan masuk atau gunakan email lain.');
  }

  const passwordHash = await argon2.hash(input.password, {
    type: argon2.argon2id,
  });

  const inserted = await query<UserRow>(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'user')
     RETURNING id, name, email, role`,
    [cleanName, cleanEmail, passwordHash]
  );

  const user = inserted.rows[0];
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<AuthUser> {
  const cleanEmail = input.email.trim().toLowerCase();

  const result = await query<UserRow>(
    'SELECT id, name, email, password_hash, role FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1',
    [cleanEmail]
  );

  const user = result.rows[0];
  if (!user) {
    throw new HttpError(401, 'Email atau password salah.');
  }

  const valid = await argon2.verify(user.password_hash, input.password);
  if (!valid) {
    throw new HttpError(401, 'Email atau password salah.');
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function getUserById(userId: string): Promise<AuthUser | null> {
  const res = await query<UserRow>(
    'SELECT id, name, email, role FROM users WHERE id = $1 LIMIT 1',
    [userId]
  );
  const user = res.rows[0];
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}
