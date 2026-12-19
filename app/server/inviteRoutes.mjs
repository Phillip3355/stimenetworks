import 'server-only';
import { isSameOriginRequest, readSmallJson } from './requestSecurity.mjs';
import {
  CREATOR_COOKIE_NAME,
  INVITE_TTL_HOURS,
  authorizeAdminRequest,
  createServiceSupabaseClient,
  generateOpaqueToken,
  getClientActorKey,
  hashInviteSecret,
  isMissingInviteSchemaError,
  parseCookies,
  sanitizeHttpUrl,
  validateInviteCodeFormat,
  validateInviteNote,
  validateInviterName,
  verifyCreatorSession,
} from './inviteSecurity.mjs';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DEFAULT_KAKAO_URL = 'https://open.kakao.com/o/giIdh0mi';
const DEFAULT_DISCORD_URL = 'https://discord.gg/SMBzV6BzeE';

export function jsonNoStore(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json',
      'cache-control': 'no-store',
      'referrer-policy': 'no-referrer',
    },
  });
}

function firstRow(data) {
  return Array.isArray(data) ? (data[0] ?? null) : (data ?? null);
}

function resolveOrigin(request, environment) {
  try {
    const parsed = new URL(request.url);
    const rawHost =
      request.headers?.get?.('x-forwarded-host')?.split(',')[0]?.trim() ||
      request.headers?.get?.('host')?.trim() ||
      '';
    const rawProto =
      request.headers?.get?.('x-forwarded-proto')?.split(',')[0]?.trim() ||
      parsed.protocol.replace(/:$/, '') ||
      'http';
    const safeProto = rawProto === 'https' ? 'https' : 'http';
    if (rawHost && /^[a-zA-Z0-9._:\-[\]]+$/.test(rawHost) && !rawHost.startsWith('0.0.0.0')) {
      return `${safeProto}://${rawHost}`;
    }
    return parsed.origin;
  } catch {
    return environment.SITE_URL || 'https://stimemc.xyz';
  }
}

export async function handleCreateInvite(
  request,
  environment = process.env,
  {
    createSupabaseClient = createServiceSupabaseClient,
    authorizeAdmin = authorizeAdminRequest,
  } = {},
) {
  if (!isSameOriginRequest(request)) return jsonNoStore({ error: 'Forbidden.' }, 403);

  let body;
  try {
    body = await readSmallJson(request, 2048);
  } catch (error) {
    return jsonNoStore({ error: 'Invalid request body.' }, error.status ?? 400);
  }

  const inviterName = validateInviterName(body?.inviterName);
  const note = validateInviteNote(body?.note);
  if (!inviterName || note === null) {
    return jsonNoStore({ error: '초대자 이름(1~40자)을 확인해 주세요.' }, 400);
  }

  const client = createSupabaseClient(environment);
  if (!client) {
    return jsonNoStore({ error: '서버 데이터베이스가 설정되지 않았습니다.' }, 503);
  }

  const { data: cfgData, error: cfgError } = await client.rpc('get_invite_gate_config');
  if (cfgError) {
    if (isMissingInviteSchemaError(cfgError)) {
      return jsonNoStore({ error: '초대장 데이터베이스 마이그레이션이 필요합니다.', code: 'SCHEMA_NOT_READY' }, 503);
    }
    return jsonNoStore({ error: '초대장 설정을 확인하지 못했습니다.' }, 500);
  }
  const config = firstRow(cfgData);
  const cookies = parseCookies(request.headers.get('cookie'));
  const hasCreatorSession =
    config &&
    Boolean(config.entry_key_hash) &&
    verifyCreatorSession(cookies[CREATOR_COOKIE_NAME], config.entry_key_version, environment);

  let authorized = hasCreatorSession;
  if (!authorized) {
    const admin = await authorizeAdmin(client, request);
    authorized = admin.ok;
  }
  if (!authorized) {
    return jsonNoStore({ error: '초대장 제작 권한이 만료되었거나 유효하지 않습니다.' }, 403);
  }

  const { token, tokenHint } = generateOpaqueToken(32);
  const tokenHash = hashInviteSecret(token, environment);
  const actorKey = getClientActorKey(request);

  const { data: createdData, error: createError } = await client.rpc('create_member_invite', {
    p_token_hash: tokenHash,
    p_token_hint: tokenHint,
    p_inviter_name: inviterName,
    p_note: note,
    p_ttl_hours: INVITE_TTL_HOURS,
    p_actor_key: actorKey,
  });

  if (createError) {
    if (/Request limit exceeded/i.test(createError.message ?? '')) {
      return jsonNoStore({ error: '잠시 후 다시 시도해 주세요. (생성 요청 한도 초과)' }, 429);
    }
    if (isMissingInviteSchemaError(createError)) {
      return jsonNoStore({ error: '초대장 데이터베이스 마이그레이션이 필요합니다.', code: 'SCHEMA_NOT_READY' }, 503);
    }
    return jsonNoStore({ error: '초대장을 생성하지 못했습니다.' }, 500);
  }

  const invite = firstRow(createdData);
  if (!invite) return jsonNoStore({ error: '초대장을 생성하지 못했습니다.' }, 500);

  const origin = resolveOrigin(request, environment);
  return jsonNoStore(
    {
      id: invite.id,
      code: token,
      invitePath: `/invite/${token}`,
      inviteUrl: `${origin}/invite/${token}`,
      tokenHint: invite.token_hint,
      inviterName: invite.inviter_name,
      note: invite.note,
      acceptCount: invite.accept_count,
      createdAt: invite.created_at,
      expiresAt: invite.expires_at,
    },
    201,
  );
}

export async function handlePreviewInvite(
  request,
  environment = process.env,
  { createSupabaseClient = createServiceSupabaseClient } = {},
) {
  let codeParam = '';
  try {
    codeParam = new URL(request.url).searchParams.get('code') ?? '';
  } catch {
    return jsonNoStore({ status: 'not_found' }, 200);
  }

  const code = validateInviteCodeFormat(codeParam);
  if (!code) return jsonNoStore({ status: 'not_found' }, 200);

  const client = createSupabaseClient(environment);
  if (!client) {
    return jsonNoStore({ error: '서버 데이터베이스가 설정되지 않았습니다.' }, 503);
  }

  const tokenHash = hashInviteSecret(code, environment);
  const { data, error } = await client.rpc('get_invite_by_hash', { p_token_hash: tokenHash });
  if (error) {
    if (isMissingInviteSchemaError(error)) {
      return jsonNoStore({ error: '초대장 데이터베이스 마이그레이션이 필요합니다.', code: 'SCHEMA_NOT_READY' }, 503);
    }
    return jsonNoStore({ error: '초대장을 조회하지 못했습니다.' }, 500);
  }

  const row = firstRow(data);
  if (!row) return jsonNoStore({ status: 'not_found' }, 200);

  const status = row.revoked_at
    ? 'revoked'
    : new Date(row.expires_at).getTime() <= Date.now()
      ? 'expired'
      : 'active';

  return jsonNoStore(
    {
      status,
      inviterName: row.inviter_name,
      note: row.note,
      acceptCount: row.accept_count,
      createdAt: row.created_at,
      expiresAt: row.expires_at,
    },
    200,
  );
}

export async function handleAcceptInvite(
  request,
  environment = process.env,
  { createSupabaseClient = createServiceSupabaseClient } = {},
) {
  if (!isSameOriginRequest(request)) return jsonNoStore({ error: 'Forbidden.' }, 403);

  let body;
  try {
    body = await readSmallJson(request, 1024);
  } catch (error) {
    return jsonNoStore({ error: 'Invalid request body.' }, error.status ?? 400);
  }

  const code = validateInviteCodeFormat(body?.code);
  if (!code || body?.agreed !== true) {
    return jsonNoStore({ error: '규칙 및 이용약관에 동의해 주세요.' }, 400);
  }

  const client = createSupabaseClient(environment);
  if (!client) {
    return jsonNoStore({ error: '서버 데이터베이스가 설정되지 않았습니다.' }, 503);
  }

  const tokenHash = hashInviteSecret(code, environment);
  const actorKey = getClientActorKey(request);
  const { data, error } = await client.rpc('accept_member_invite', {
    p_token_hash: tokenHash,
    p_actor_key: actorKey,
  });

  if (error) {
    if (/Request limit exceeded/i.test(error.message ?? '')) {
      return jsonNoStore({ error: '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.' }, 429);
    }
    if (isMissingInviteSchemaError(error)) {
      return jsonNoStore({ error: '초대장 데이터베이스 마이그레이션이 필요합니다.', code: 'SCHEMA_NOT_READY' }, 503);
    }
    return jsonNoStore({ error: '초대 수락 처리 중 오류가 발생했습니다.' }, 500);
  }

  const accepted = firstRow(data);
  if (!accepted) {
    return jsonNoStore({ error: '유효하지 않거나 만료/회수된 초대장입니다.' }, 410);
  }

  return jsonNoStore(
    {
      ok: true,
      inviterName: accepted.inviter_name,
      expiresAt: accepted.expires_at,
      acceptCount: accepted.accept_count,
      community: {
        kakaoUrl: accepted.kakao_url || DEFAULT_KAKAO_URL,
        kakaoCode: accepted.kakao_code || '',
        discordUrl: accepted.discord_url || DEFAULT_DISCORD_URL,
      },
    },
    200,
  );
}

export async function handleAdminGetInvites(
  request,
  environment = process.env,
  {
    createSupabaseClient = createServiceSupabaseClient,
    authorizeAdmin = authorizeAdminRequest,
  } = {},
) {
  const client = createSupabaseClient(environment);
  if (!client) return jsonNoStore({ error: 'Database not configured.' }, 503);

  const admin = await authorizeAdmin(client, request);
  if (!admin.ok) return jsonNoStore({ error: 'Unauthorized.' }, 401);

  const [{ data: cfgData, error: cfgError }, { data: listData, error: listError }] = await Promise.all([
    client.rpc('get_invite_gate_config'),
    client.rpc('list_admin_invites'),
  ]);

  const err = cfgError || listError;
  if (err) {
    if (isMissingInviteSchemaError(err)) {
      return jsonNoStore({ error: '초대장 데이터베이스 마이그레이션(20261207_invite_system.sql)이 필요합니다.', code: 'SCHEMA_NOT_READY' }, 503);
    }
    return jsonNoStore({ error: '초대장 목록을 불러오지 못했습니다.' }, 500);
  }

  const config = firstRow(cfgData);
  const invites = Array.isArray(listData) ? listData : [];

  return jsonNoStore(
    {
      config: {
        hasEntryKey: Boolean(config?.entry_key_hash),
        entryKeyHint: config?.entry_key_hint ?? '',
        entryKeyVersion: config?.entry_key_version ?? 1,
        kakaoUrl: config?.kakao_url || DEFAULT_KAKAO_URL,
        kakaoCode: config?.kakao_code ?? '',
        discordUrl: config?.discord_url || DEFAULT_DISCORD_URL,
        updatedAt: config?.updated_at ?? null,
      },
      invites: invites.map((row) => ({
        id: row.id,
        tokenHint: row.token_hint,
        inviterName: row.inviter_name,
        note: row.note,
        acceptCount: row.accept_count,
        createdAt: row.created_at,
        expiresAt: row.expires_at,
        revokedAt: row.revoked_at,
      })),
    },
    200,
  );
}

export async function handleAdminUpdateConfig(
  request,
  environment = process.env,
  {
    createSupabaseClient = createServiceSupabaseClient,
    authorizeAdmin = authorizeAdminRequest,
  } = {},
) {
  if (!isSameOriginRequest(request)) return jsonNoStore({ error: 'Forbidden.' }, 403);

  const client = createSupabaseClient(environment);
  if (!client) return jsonNoStore({ error: 'Database not configured.' }, 503);

  const admin = await authorizeAdmin(client, request);
  if (!admin.ok) return jsonNoStore({ error: 'Unauthorized.' }, 401);

  let body;
  try {
    body = await readSmallJson(request, 4096);
  } catch (error) {
    return jsonNoStore({ error: 'Invalid request body.' }, error.status ?? 400);
  }

  const kakaoUrl = sanitizeHttpUrl(body?.kakaoUrl);
  const discordUrl = sanitizeHttpUrl(body?.discordUrl);
  const kakaoCode = typeof body?.kakaoCode === 'string' ? body.kakaoCode.trim() : '';
  if (kakaoUrl === null || discordUrl === null || kakaoCode.length > 80) {
    return jsonNoStore({ error: '올바른 URL(http/https) 및 참여코드(80자 이하)를 입력해 주세요.' }, 400);
  }

  const { data, error } = await client.rpc('update_invite_gate_config', {
    p_kakao_url: kakaoUrl,
    p_kakao_code: kakaoCode,
    p_discord_url: discordUrl,
    p_updated_by: admin.email ?? 'admin',
  });

  if (error) {
    if (isMissingInviteSchemaError(error)) {
      return jsonNoStore({ error: '초대장 데이터베이스 마이그레이션이 필요합니다.', code: 'SCHEMA_NOT_READY' }, 503);
    }
    return jsonNoStore({ error: '커뮤니티 설정을 저장하지 못했습니다.' }, 500);
  }

  const updated = firstRow(data);
  return jsonNoStore(
    {
      config: {
        entryKeyHint: updated?.entry_key_hint ?? '',
        entryKeyVersion: updated?.entry_key_version ?? 1,
        kakaoUrl: updated?.kakao_url ?? '',
        kakaoCode: updated?.kakao_code ?? '',
        discordUrl: updated?.discord_url ?? '',
        updatedAt: updated?.updated_at ?? null,
      },
    },
    200,
  );
}

export async function handleAdminRotateEntry(
  request,
  environment = process.env,
  {
    createSupabaseClient = createServiceSupabaseClient,
    authorizeAdmin = authorizeAdminRequest,
  } = {},
) {
  if (!isSameOriginRequest(request)) return jsonNoStore({ error: 'Forbidden.' }, 403);

  const client = createSupabaseClient(environment);
  if (!client) return jsonNoStore({ error: 'Database not configured.' }, 503);

  const admin = await authorizeAdmin(client, request);
  if (!admin.ok) return jsonNoStore({ error: 'Unauthorized.' }, 401);

  const { token: entryKey, tokenHint } = generateOpaqueToken(32);
  const entryKeyHash = hashInviteSecret(entryKey, environment);

  const { data, error } = await client.rpc('rotate_invite_entry_key', {
    p_entry_key_hash: entryKeyHash,
    p_entry_key_hint: tokenHint,
    p_updated_by: admin.email ?? 'admin',
  });

  if (error) {
    if (isMissingInviteSchemaError(error)) {
      return jsonNoStore({ error: '초대장 데이터베이스 마이그레이션이 필요합니다.', code: 'SCHEMA_NOT_READY' }, 503);
    }
    return jsonNoStore({ error: '입장 링크를 재발급하지 못했습니다.' }, 500);
  }

  const rotated = firstRow(data);
  const origin = resolveOrigin(request, environment);
  return jsonNoStore(
    {
      entryPath: `/invite/enter/${entryKey}`,
      entryUrl: `${origin}/invite/enter/${entryKey}`,
      entryKeyHint: rotated?.entry_key_hint ?? tokenHint,
      entryKeyVersion: rotated?.entry_key_version ?? 1,
      updatedAt: rotated?.updated_at ?? null,
    },
    200,
  );
}

export async function handleAdminRevokeInvite(
  request,
  inviteId,
  environment = process.env,
  {
    createSupabaseClient = createServiceSupabaseClient,
    authorizeAdmin = authorizeAdminRequest,
  } = {},
) {
  if (!isSameOriginRequest(request)) return jsonNoStore({ error: 'Forbidden.' }, 403);

  const client = createSupabaseClient(environment);
  if (!client) return jsonNoStore({ error: 'Database not configured.' }, 503);

  const admin = await authorizeAdmin(client, request);
  if (!admin.ok) return jsonNoStore({ error: 'Unauthorized.' }, 401);

  if (typeof inviteId !== 'string' || !UUID_RE.test(inviteId)) {
    return jsonNoStore({ error: 'Invalid invite id.' }, 400);
  }

  const { data, error } = await client.rpc('revoke_member_invite', { p_invite_id: inviteId });
  if (error) {
    if (isMissingInviteSchemaError(error)) {
      return jsonNoStore({ error: '초대장 데이터베이스 마이그레이션이 필요합니다.', code: 'SCHEMA_NOT_READY' }, 503);
    }
    return jsonNoStore({ error: '초대장을 회수하지 못했습니다.' }, 500);
  }

  const revoked = firstRow(data);
  if (!revoked) return jsonNoStore({ error: '이미 회수되었거나 존재하지 않는 초대장입니다.' }, 404);

  return jsonNoStore({ ok: true, id: revoked.id, revokedAt: revoked.revoked_at }, 200);
}
