import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CREATOR_COOKIE_NAME,
  generateOpaqueToken,
  hashInviteSecret,
  sanitizeHttpUrl,
  signCreatorSession,
  timingSafeHexEqual,
  validateInviteCodeFormat,
  validateInviterName,
  verifyCreatorSession,
} from '../app/server/inviteSecurity.mjs';
import {
  handleAcceptInvite,
  handleAdminGetInvites,
  handleAdminRevokeInvite,
  handleAdminRotateEntry,
  handleAdminUpdateConfig,
  handleCreateInvite,
  handlePreviewInvite,
} from '../app/server/inviteRoutes.mjs';

const env = {
  INVITE_TOKEN_PEPPER: 'unit-test-pepper',
  INVITE_SESSION_SECRET: 'unit-test-session-secret',
  NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'test-service-key',
};

function createFakeSupabase() {
  const config = {
    entry_key_hash: hashInviteSecret('initial-entry-key-123456', env),
    entry_key_hint: 'init…3456',
    entry_key_version: 3,
    kakao_url: 'https://open.kakao.com/o/demo',
    kakao_code: 'code77',
    discord_url: 'https://discord.gg/demo',
    updated_at: '2026-12-07T11:00:00.000Z',
  };
  const invites = new Map();
  let seq = 0;

  return {
    state: { config, invites },
    async rpc(name, params = {}) {
      if (name === 'get_invite_gate_config') {
        return { data: [config], error: null };
      }
      if (name === 'create_member_invite') {
        seq += 1;
        const id = `11111111-1111-4111-8111-${String(seq).padStart(12, '0')}`;
        const now = new Date();
        const expires = new Date(now.getTime() + (params.p_ttl_hours ?? 24) * 3600 * 1000);
        const row = {
          id,
          token_hash: params.p_token_hash,
          token_hint: params.p_token_hint,
          inviter_name: params.p_inviter_name,
          note: params.p_note ?? '',
          accept_count: 0,
          created_at: now.toISOString(),
          expires_at: expires.toISOString(),
          revoked_at: null,
        };
        invites.set(row.token_hash, row);
        return { data: [row], error: null };
      }
      if (name === 'get_invite_by_hash') {
        const row = invites.get(params.p_token_hash);
        return { data: row ? [row] : [], error: null };
      }
      if (name === 'accept_member_invite') {
        const row = invites.get(params.p_token_hash);
        if (!row || row.revoked_at || new Date(row.expires_at).getTime() <= Date.now()) {
          return { data: [], error: null };
        }
        row.accept_count += 1;
        return {
          data: [
            {
              invite_id: row.id,
              inviter_name: row.inviter_name,
              expires_at: row.expires_at,
              accept_count: row.accept_count,
              kakao_url: config.kakao_url,
              kakao_code: config.kakao_code,
              discord_url: config.discord_url,
            },
          ],
          error: null,
        };
      }
      if (name === 'list_admin_invites') {
        return { data: [...invites.values()], error: null };
      }
      if (name === 'update_invite_gate_config') {
        config.kakao_url = params.p_kakao_url;
        config.kakao_code = params.p_kakao_code;
        config.discord_url = params.p_discord_url;
        return { data: [config], error: null };
      }
      if (name === 'rotate_invite_entry_key') {
        config.entry_key_hash = params.p_entry_key_hash;
        config.entry_key_hint = params.p_entry_key_hint;
        config.entry_key_version += 1;
        return { data: [config], error: null };
      }
      if (name === 'revoke_member_invite') {
        for (const row of invites.values()) {
          if (row.id === params.p_invite_id && !row.revoked_at) {
            row.revoked_at = new Date().toISOString();
            return { data: [{ id: row.id, revoked_at: row.revoked_at }], error: null };
          }
        }
        return { data: [], error: null };
      }
      return { data: null, error: new Error(`Unexpected rpc: ${name}`) };
    },
  };
}

test('inviteSecurity tokens, HMAC cookies, and URL/input validators behave securely', () => {
  const { token, tokenHint } = generateOpaqueToken(32);
  assert.match(token, /^[A-Za-z0-9]{32}$/);
  assert.ok(validateInviteCodeFormat(token));
  assert.ok(tokenHint.includes('…'));
  assert.equal(validateInviteCodeFormat('short'), null);
  assert.equal(validateInviterName('  Phillip  '), 'Phillip');
  assert.equal(validateInviterName('   '), null);
  assert.equal(sanitizeHttpUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeHttpUrl('https://open.kakao.com/o/abc'), 'https://open.kakao.com/o/abc');

  const h1 = hashInviteSecret(token, env);
  const h2 = hashInviteSecret(token, env);
  assert.equal(timingSafeHexEqual(h1, h2), true);
  assert.equal(timingSafeHexEqual(h1, '0'.repeat(h1.length)), false);

  const now = 1_700_000_000_000;
  const cookie = signCreatorSession({ version: 3, exp: now + 60_000 }, env);
  assert.equal(verifyCreatorSession(cookie, 3, env, now), true);
  assert.equal(verifyCreatorSession(cookie, 4, env, now), false); // rotated version invalidates old cookie
  assert.equal(verifyCreatorSession(cookie, 3, env, now + 120_000), false); // expired
  assert.equal(verifyCreatorSession(`${cookie}tampered`, 3, env, now), false);
});

test('copy-proof invite create -> preview -> unlimited 24h accept -> admin revoke flow', async () => {
  const client = createFakeSupabase();
  const deps = {
    createSupabaseClient: () => client,
    authorizeAdmin: async (_c, req) => ({
      ok: req.headers.get('authorization') === 'Bearer admin-jwt',
      email: 'admin@example.com',
    }),
  };

  // 1. Direct POST without creator cookie or admin JWT is rejected
  const unauthCreate = await handleCreateInvite(
    new Request('https://stimemc.xyz/api/invites', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ inviterName: '민수' }),
    }),
    env,
    deps,
  );
  assert.equal(unauthCreate.status, 403);
  assert.equal(unauthCreate.headers.get('cache-control'), 'no-store');

  // 2. Valid creator cookie creates a 24-hour invite
  const cookieVal = signCreatorSession({ version: 3, exp: Date.now() + 300_000 }, env);
  const createdRes = await handleCreateInvite(
    new Request('https://stimemc.xyz/api/invites', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        cookie: `${CREATOR_COOKIE_NAME}=${encodeURIComponent(cookieVal)}`,
      },
      body: JSON.stringify({ inviterName: '민수', note: '지훈이' }),
    }),
    env,
    deps,
  );
  assert.equal(createdRes.status, 201);
  const created = await createdRes.json();
  assert.equal(created.inviterName, '민수');
  assert.ok(created.inviteUrl.startsWith('https://stimemc.xyz/invite/'));

  // 3. Preview does not leak community links
  const previewRes = await handlePreviewInvite(
    new Request(`https://stimemc.xyz/api/invites/preview?code=${created.code}`),
    env,
    deps,
  );
  const preview = await previewRes.json();
  assert.equal(preview.status, 'active');
  assert.equal(preview.inviterName, '민수');
  assert.equal('community' in preview, false);

  // 4. Accepting without agreed=true fails
  const unagreed = await handleAcceptInvite(
    new Request('https://stimemc.xyz/api/invites/accept', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code: created.code, agreed: false }),
    }),
    env,
    deps,
  );
  assert.equal(unagreed.status, 400);

  // 5. Unlimited accepts within 24 hours succeed & unlock community links
  for (let i = 1; i <= 2; i++) {
    const accRes = await handleAcceptInvite(
      new Request('https://stimemc.xyz/api/invites/accept', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code: created.code, agreed: true }),
      }),
      env,
      deps,
    );
    assert.equal(accRes.status, 200);
    const acc = await accRes.json();
    assert.equal(acc.acceptCount, i);
    assert.equal(acc.community.kakaoUrl, 'https://open.kakao.com/o/demo');
    assert.equal(acc.community.kakaoCode, 'code77');
    assert.equal(acc.community.discordUrl, 'https://discord.gg/demo');
  }

  // 6. Admin rotates entry key -> old creator cookie is immediately invalidated
  const rotateRes = await handleAdminRotateEntry(
    new Request('https://stimemc.xyz/api/admin/invites/rotate-entry', {
      method: 'POST',
      headers: { authorization: 'Bearer admin-jwt' },
    }),
    env,
    deps,
  );
  assert.equal(rotateRes.status, 200);
  const rotated = await rotateRes.json();
  assert.equal(rotated.entryKeyVersion, 4);

  const staleCreate = await handleCreateInvite(
    new Request('https://stimemc.xyz/api/invites', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        cookie: `${CREATOR_COOKIE_NAME}=${encodeURIComponent(cookieVal)}`,
      },
      body: JSON.stringify({ inviterName: '민수' }),
    }),
    env,
    deps,
  );
  assert.equal(staleCreate.status, 403);

  // 7. Admin revokes invite -> subsequent accept returns 410
  const revokeRes = await handleAdminRevokeInvite(
    new Request(`https://stimemc.xyz/api/admin/invites/${created.id}`, {
      method: 'DELETE',
      headers: { authorization: 'Bearer admin-jwt' },
    }),
    created.id,
    env,
    deps,
  );
  assert.equal(revokeRes.status, 200);

  const afterRevoke = await handleAcceptInvite(
    new Request('https://stimemc.xyz/api/invites/accept', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code: created.code, agreed: true }),
    }),
    env,
    deps,
  );
  assert.equal(afterRevoke.status, 410);

  // 8. Admin routes enforce auth & URL sanitization
  const unauthAdmin = await handleAdminGetInvites(new Request('https://stimemc.xyz/api/admin/invites'), env, deps);
  assert.equal(unauthAdmin.status, 401);

  const badUrlCfg = await handleAdminUpdateConfig(
    new Request('https://stimemc.xyz/api/admin/invites/config', {
      method: 'PUT',
      headers: { 'content-type': 'application/json', authorization: 'Bearer admin-jwt' },
      body: JSON.stringify({ kakaoUrl: 'javascript:evil()', kakaoCode: '1234', discordUrl: '' }),
    }),
    env,
    deps,
  );
  assert.equal(badUrlCfg.status, 400);
});
