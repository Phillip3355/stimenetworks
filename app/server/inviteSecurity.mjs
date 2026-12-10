import 'server-only';
import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

export const CREATOR_COOKIE_NAME = 'stime_invite_creator';
export const CREATOR_COOKIE_TTL_SECONDS = 900; // 15 minutes
export const INVITE_TTL_HOURS = 24;

const ALPHANUMERIC_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

export function generateOpaqueToken(length = 32) {
  const targetLen = Math.max(24, Math.min(64, Number(length) || 32));
  const limit = Math.floor(256 / ALPHANUMERIC_CHARS.length) * ALPHANUMERIC_CHARS.length; // 248 (unbiased)
  let token = '';
  while (token.length < targetLen) {
    const bytes = crypto.randomBytes(targetLen * 2);
    for (let i = 0; i < bytes.length && token.length < targetLen; i++) {
      if (bytes[i] < limit) {
        token += ALPHANUMERIC_CHARS[bytes[i] % ALPHANUMERIC_CHARS.length];
      }
    }
  }
  const tokenHint = token.length >= 8 ? `${token.slice(0, 4)}…${token.slice(-4)}` : token;
  return { token, tokenHint };
}

export function hashInviteSecret(secret, environment = process.env) {
  const pepper =
    environment.INVITE_TOKEN_PEPPER ||
    environment.SUPABASE_SERVICE_ROLE_KEY ||
    'stimemc-local-invite-pepper';
  return crypto
    .createHmac('sha256', pepper)
    .update(`stime-invite-v1:${String(secret ?? '')}`)
    .digest('hex');
}

export function timingSafeHexEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length === 0 || a.length !== b.length) {
    return false;
  }
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  return crypto.timingSafeEqual(bufA, bufB);
}

function getSessionSecret(environment = process.env) {
  return (
    environment.INVITE_SESSION_SECRET ||
    environment.SUPABASE_SERVICE_ROLE_KEY ||
    'stimemc-local-session-secret'
  );
}

export function signCreatorSession({ version, exp }, environment = process.env) {
  const payload = Buffer.from(JSON.stringify({ v: version, exp })).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret(environment))
    .update(`creator-session-v1:${payload}`)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyCreatorSession(
  cookieValue,
  expectedVersion,
  environment = process.env,
  nowMs = Date.now(),
) {
  if (typeof cookieValue !== 'string' || !Number.isInteger(expectedVersion)) return false;
  const parts = cookieValue.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret(environment))
    .update(`creator-session-v1:${payload}`)
    .digest('base64url');

  if (!timingSafeHexEqual(sig, expectedSig)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return (
      decoded &&
      Number.isInteger(decoded.v) &&
      decoded.v === expectedVersion &&
      typeof decoded.exp === 'number' &&
      Number.isFinite(decoded.exp) &&
      decoded.exp > nowMs
    );
  } catch {
    return false;
  }
}

export function parseCookies(cookieHeader) {
  const cookies = {};
  if (typeof cookieHeader !== 'string' || !cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

export function getClientActorKey(request) {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const realIp = request.headers.get('x-real-ip')?.trim();
  const raw = forwarded || realIp || 'unknown';
  return crypto.createHash('sha256').update(`actor:${raw}`).digest('hex').slice(0, 32);
}

export function validateInviteCodeFormat(raw) {
  if (typeof raw !== 'string') return null;
  const code = raw.trim();
  return /^[A-Za-z0-9_-]{16,96}$/.test(code) ? code : null;
}

export function validateInviterName(raw) {
  if (typeof raw !== 'string') return null;
  const name = raw.trim();
  if (name.length < 1 || name.length > 40) return null;
  return name;
}

export function validateInviteNote(raw) {
  if (raw == null) return '';
  if (typeof raw !== 'string') return null;
  const note = raw.trim();
  return note.length <= 120 ? note : null;
}

export function sanitizeHttpUrl(raw) {
  if (raw == null || raw === '') return '';
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.length > 500) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isMissingInviteSchemaError(error) {
  const code = error?.code ?? '';
  const msg = String(error?.message ?? '');
  return (
    code === '42883' ||
    code === '42P01' ||
    code === 'PGRST202' ||
    /could not find the function|does not exist/i.test(msg)
  );
}

export function createServiceSupabaseClient(environment = process.env) {
  const url = environment.NEXT_PUBLIC_SUPABASE_URL;
  const key = environment.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function authorizeAdminRequest(client, request) {
  const token = request.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];
  if (!token) return { ok: false, email: null };

  try {
    const { data: userData, error: userError } = await client.auth.getUser(token);
    const user = userData?.user;
    if (userError || !user?.email || !user.email_confirmed_at) {
      return { ok: false, email: null };
    }

    const { data: adminRow, error: adminError } = await client
      .from('support_admins')
      .select('email')
      .ilike('email', user.email)
      .maybeSingle();

    if (adminError || !adminRow) return { ok: false, email: null };
    return { ok: true, email: user.email };
  } catch {
    return { ok: false, email: null };
  }
}
