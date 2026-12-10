import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const owner = '11111111-1111-4111-8111-111111111111';
const other = '22222222-2222-4222-8222-222222222222';
const admin = '33333333-3333-4333-8333-333333333333';
const ticket = '44444444-4444-4444-8444-444444444444';
const guest = '55555555-5555-4555-8555-555555555555';

async function database() {
  const db = new PGlite();
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
    CREATE SCHEMA auth;
    CREATE TABLE auth.users(id uuid PRIMARY KEY, email text, email_confirmed_at timestamptz);
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    CREATE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql AS $$ SELECT coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
    GRANT USAGE ON SCHEMA auth TO anon, authenticated;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon, authenticated, service_role;
    INSERT INTO auth.users VALUES ('${owner}', 'player@example.com', now()), ('${other}', 'other@example.com', now()),
      ('${admin}', 'cwj120408@gmail.com', now());`);
  let sql = await readFile(new URL('../database/schema.sql', import.meta.url), 'utf8');
  // PGlite has UUID generation built in, but not logical replication.
  sql = sql.replace(/-- BEGIN REALTIME SETUP[\s\S]*?-- END REALTIME SETUP/g, '');
  await db.exec(sql);
  await db.exec(`INSERT INTO public.inquiries(id,user_id,nickname,inquiry_code) VALUES
    ('${ticket}','${owner}','Player','STM-TEST123456789ABCDE'),
    ('${guest}',NULL,'Guest','STM-GUEST123456789ABCD');`);
  return db;
}

async function asUser(db, id, sql) {
  await db.exec(`SET ROLE authenticated; SELECT set_config('request.jwt.claim.sub', '${id}', false);
    SELECT set_config('request.jwt.claims', '{"email":"${id === admin ? 'cwj120408@gmail.com' : 'player@example.com'}"}', false);`);
  try { return await db.query(sql); } finally { await db.exec('RESET ROLE'); }
}

test('database enforces authorization even when the browser is bypassed', async (t) => {
  const db = await database();
  t.after(() => db.close());
  await t.test('fresh installations expose no join request storage or RPCs', async () => {
    const { rows } = await db.query(`SELECT to_regclass('public.join_requests') AS requests,
      to_regprocedure('public.get_stimemc_join_requests()') AS list,
      to_regprocedure('public.complete_stimemc_join_request(uuid)') AS complete,
      to_regprocedure('private.guard_join_request()') AS guard,
      to_regprocedure('private.is_stimemc_admin()') AS helper`);
    assert.deepEqual(rows[0], { requests: null, list: null, complete: null, guard: null, helper: null });
  });
  await t.test('ordinary users cannot publish reports', async () => {
    await assert.rejects(() => asUser(db, owner, "INSERT INTO reports(slug,content) VALUES ('forged','fake')"));
  });
  await t.test('notification functions cannot be called through the public database API', async () => {
    for (const role of ['anon', 'authenticated']) {
      await db.exec(`SET ROLE ${role}`);
      try {
        for (const name of ['claim_inquiry_telegram_alert','claim_inquiry_message_telegram_alert']) {
          await assert.rejects(() => db.query(`SELECT public.${name}('${ticket}')`));
        }
        for (const name of ['mark_inquiry_telegram_alert_sent','release_inquiry_telegram_alert','mark_inquiry_message_telegram_alert_sent','release_inquiry_message_telegram_alert']) {
          await assert.rejects(() => db.query(`SELECT public.${name}('${ticket}','${guest}')`));
        }
      } finally { await db.exec('RESET ROLE'); }
    }
  });
  await t.test('owners cannot impersonate an administrator', async () => {
    await assert.rejects(() => asUser(db, owner, `INSERT INTO inquiry_messages(inquiry_id,sender,message) VALUES ('${ticket}','admin','forged')`));
  });
  await t.test('owners cannot detach a private inquiry from their account', async () => {
    await assert.rejects(() => asUser(db, owner, `UPDATE inquiries SET user_id=NULL WHERE id='${ticket}'`));
  });
  await t.test('owners cannot choose notification claim or creation timestamps', async () => {
    await assert.rejects(() => asUser(db, owner, `UPDATE inquiries SET telegram_alert_sent_at=NULL, created_at=now() WHERE id='${ticket}'`));
  });
  await t.test('another member cannot read or message this inquiry', async () => {
    assert.equal((await asUser(db, other, `SELECT id FROM inquiries WHERE id='${ticket}'`)).rows.length, 0);
    await assert.rejects(() => asUser(db, other, `INSERT INTO inquiry_messages(inquiry_id,sender,message) VALUES ('${ticket}','user','intrusion')`));
  });
  await t.test('member and admin messages still work', async () => {
    await asUser(db, owner, `INSERT INTO inquiry_messages(inquiry_id,sender,message) VALUES ('${ticket}','user','hello')`);
    await asUser(db, admin, `INSERT INTO inquiry_messages(inquiry_id,sender,message) VALUES ('${ticket}','admin','reply')`);
    await asUser(db, admin, "INSERT INTO reports(slug,content) VALUES ('news-test','Public report')");
  });
  await t.test('admins can edit case-sensitive News without changing its ID, link or publication date', async () => {
    const original = (await asUser(db, admin, "INSERT INTO reports(slug,content) VALUES ('News','Original news') RETURNING id,slug,created_at")).rows[0];
    const updated = (await asUser(db, admin, `UPDATE reports SET content='Revised news' WHERE id='${original.id}' RETURNING id,slug,content,created_at`)).rows[0];
    assert.equal(updated.id, original.id);
    assert.equal(updated.slug, 'News');
    assert.equal(updated.created_at.getTime(), original.created_at.getTime());
    assert.equal(updated.content, 'Revised news');
    for (const slug of ['news', 'news/october', 'api/test', 'auth/callback', 'taskboard']) {
      await assert.rejects(() => asUser(db, admin, `INSERT INTO reports(slug,content) VALUES ('${slug}','Invalid route')`), error => error.code === '23514');
    }
    const denied = await asUser(db, owner, `UPDATE reports SET content='Forged' WHERE id='${original.id}' RETURNING id`);
    assert.equal(denied.rows.length, 0);
  });
  await t.test('unconfirmed admin email is denied', async () => {
    await db.exec(`UPDATE auth.users SET email_confirmed_at=NULL WHERE id='${admin}'`);
    assert.equal((await asUser(db, admin, 'SELECT public.is_support_admin() AS allowed')).rows[0].allowed, false);
    await db.exec(`UPDATE auth.users SET email_confirmed_at=now() WHERE id='${admin}'`);
  });
  await t.test('oversized guest messages cannot reach storage', async () => {
    await db.exec('SET ROLE anon');
    try {
      await assert.rejects(() => db.query(`SELECT send_guest_inquiry_message('STM-GUEST123456789ABCD', repeat('x',12001))`));
    } finally { await db.exec('RESET ROLE'); }
  });
  await t.test('guest code access preserves messages without leaking internal fields', async () => {
    await db.exec("SET ROLE anon; SELECT set_config('request.headers','{\"x-forwarded-for\":\"192.0.2.10\"}',false)");
    try {
      const created = (await db.query("SELECT create_guest_inquiry('Guest','기타','도움','질문') AS item")).rows[0].item;
      assert.equal(created.user_id,null);
      assert.ok(created.inquiry_code.startsWith('STM-'));
      assert.equal('telegram_alert_claim_token' in created,false);
      assert.equal('guest_ip' in created,false);
      assert.equal((await db.query('SELECT * FROM get_guest_inquiry_messages($1)',[created.inquiry_code])).rows.length,1);
      const sent = (await db.query('SELECT send_guest_inquiry_message($1,$2) AS item',[created.inquiry_code,'follow up'])).rows[0].item;
      assert.equal(sent.sender,'user');
      assert.equal('telegram_alert_claim_token' in sent,false);
      assert.equal((await db.query("SELECT get_guest_inquiry('STM-TEST123456789ABCDE') AS item")).rows[0].item,null);
    } finally { await db.exec('RESET ROLE'); }
  });
  await t.test('member creation is atomic and enforces the three-per-hour quota', async () => {
    const create = "SELECT create_member_inquiry('Player','기타','content','purpose') AS item";
    await asUser(db,other,create); await asUser(db,other,create); await asUser(db,other,create);
    await assert.rejects(()=>asUser(db,other,create),error=>error.code==='P0001');
    const counts = (await db.query(`SELECT count(*)::int AS n FROM inquiries i JOIN inquiry_messages m ON m.inquiry_id=i.id WHERE i.user_id='${other}'`)).rows[0].n;
    assert.equal(counts,3);
    await assert.rejects(()=>asUser(db,other,`INSERT INTO inquiries(user_id,nickname,inquiry_code) VALUES ('${other}','bypass','STM-BYPASS123456789AB')`));
  });
  await t.test('rate limits use a rolling interval across clock boundaries', async () => {
    await db.exec("INSERT INTO private.request_events(key,created_at) SELECT md5('probe:actor'),now()-interval '30 minutes' FROM generate_series(1,3)");
    await assert.rejects(()=>db.query("SELECT private.consume_limit('probe','actor',3,3600)"),error=>error.code==='P0001');
  });
  await t.test('the security migration can be applied again without losing inquiries', async () => {
    const before = (await db.query('SELECT count(*) AS n FROM inquiries')).rows[0].n;
    await db.exec(await readFile(new URL('../database/migrations/20260907_security_hardening.sql',import.meta.url),'utf8'));
    assert.equal((await db.query('SELECT count(*) AS n FROM inquiries')).rows[0].n,before);
    await assert.rejects(()=>asUser(db,owner,"INSERT INTO reports(slug,content) VALUES ('still-denied','fake')"));
  });
  await t.test('the case-sensitive path migration upgrades legacy News safely and can run twice', async () => {
    const before = (await db.query("SELECT id,created_at FROM reports WHERE slug='News'")).rows[0];
    const migration = await readFile(new URL('../database/migrations/20261013_case_sensitive_report_paths.sql', import.meta.url), 'utf8');
    await db.exec(migration);
    await db.exec(migration);
    const updated = (await asUser(db, admin, "UPDATE reports SET content='Legacy report edited' WHERE slug='News' RETURNING id,slug,content,created_at")).rows[0];
    assert.equal(updated.id, before.id);
    assert.equal(updated.created_at.getTime(), before.created_at.getTime());
    assert.equal(updated.slug, 'News');
    assert.equal(updated.content, 'Legacy report edited');
    await assert.rejects(() => asUser(db, admin, "INSERT INTO reports(slug,content) VALUES ('news','Reserved archive')"), error => error.code === '23514');
  });
  await t.test('migrations remove legacy join requests without losing support data and can run twice', async () => {
    const before = (await db.query(`SELECT
      (SELECT count(*) FROM inquiries) AS inquiries,
      (SELECT count(*) FROM inquiry_messages) AS messages,
      (SELECT count(*) FROM reports) AS reports,
      (SELECT count(*) FROM support_admins) AS admins`)).rows[0];
    await db.exec(`CREATE TABLE IF NOT EXISTS public.join_requests (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), edition text NOT NULL,
      minecraft_nickname text NOT NULL, inviter_name text NOT NULL, contact text NOT NULL,
      rules_agreed boolean NOT NULL, privacy_agreed boolean NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE OR REPLACE FUNCTION public.get_stimemc_join_requests()
      RETURNS SETOF public.join_requests LANGUAGE sql AS $$ SELECT * FROM public.join_requests $$;
    CREATE OR REPLACE FUNCTION public.complete_stimemc_join_request(request_id uuid)
      RETURNS boolean LANGUAGE sql AS $$ SELECT true $$;
    CREATE OR REPLACE FUNCTION private.guard_join_request()
      RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RETURN NEW; END $$;
    CREATE OR REPLACE FUNCTION private.is_stimemc_admin()
      RETURNS boolean LANGUAGE sql AS $$ SELECT public.is_support_admin() $$;
    DROP TRIGGER IF EXISTS guard_join_request ON public.join_requests;
    CREATE TRIGGER guard_join_request BEFORE INSERT ON public.join_requests
      FOR EACH ROW EXECUTE FUNCTION private.guard_join_request();
    INSERT INTO public.join_requests(edition,minecraft_nickname,inviter_name,contact,rules_agreed,privacy_agreed)
      VALUES ('java','Steve','Friend','contact',true,true);`);
    const migrations = new URL('../database/migrations/', import.meta.url);
    const names = (await readdir(migrations)).filter(name => name.endsWith('.sql')).sort();
    for (let run = 0; run < 2; run++) {
      for (const name of names) await db.exec(await readFile(new URL(name, migrations), 'utf8'));
      const { rows } = await db.query(`SELECT to_regclass('public.join_requests') AS requests,
        to_regprocedure('public.get_stimemc_join_requests()') AS list,
        to_regprocedure('public.complete_stimemc_join_request(uuid)') AS complete,
        to_regprocedure('private.guard_join_request()') AS guard,
        to_regprocedure('private.is_stimemc_admin()') AS helper`);
      assert.deepEqual(rows[0], { requests: null, list: null, complete: null, guard: null, helper: null });
      assert.deepEqual((await db.query(`SELECT
        (SELECT count(*) FROM inquiries) AS inquiries,
        (SELECT count(*) FROM inquiry_messages) AS messages,
        (SELECT count(*) FROM reports) AS reports,
        (SELECT count(*) FROM support_admins) AS admins`)).rows[0], before);
    }
  });
  await t.test('invite system denies anon/authenticated direct access and enforces 24h unlimited service_role workflow', async () => {
    for (const slug of ['invite', 'map']) {
      await assert.rejects(() => asUser(db, admin, `INSERT INTO reports(slug,content) VALUES ('${slug}','Reserved')`), error => error.code === '23514');
    }
    for (const role of ['anon', 'authenticated']) {
      await db.exec(`SET ROLE ${role}`);
      try {
        await assert.rejects(() => db.query('SELECT * FROM public.member_invites'));
        await assert.rejects(() => db.query('SELECT * FROM public.invite_acceptances'));
        await assert.rejects(() => db.query('SELECT * FROM private.invite_gate_config'));
        await assert.rejects(() => db.query('SELECT * FROM public.get_invite_gate_config()'));
        await assert.rejects(() => db.query('SELECT * FROM public.list_admin_invites()'));
      } finally {
        await db.exec('RESET ROLE');
      }
    }

    await db.exec('SET ROLE service_role');
    try {
      const rotated = (await db.query(`SELECT * FROM public.rotate_invite_entry_key('${'a'.repeat(64)}', 'abcd…wxyz', 'admin@example.com')`)).rows[0];
      assert.equal(rotated.entry_key_version, 2);

      const updatedCfg = (await db.query(`SELECT * FROM public.update_invite_gate_config('https://open.kakao.com/o/test', 'stime26', 'https://discord.gg/test', 'admin@example.com')`)).rows[0];
      assert.equal(updatedCfg.kakao_url, 'https://open.kakao.com/o/test');
      assert.equal(updatedCfg.kakao_code, 'stime26');
      assert.equal(updatedCfg.discord_url, 'https://discord.gg/test');

      const invite = (await db.query(`SELECT * FROM public.create_member_invite('${'b'.repeat(64)}', 'efgh…1234', 'Phillip', 'Test group', 24, 'actor-1')`)).rows[0];
      assert.equal(invite.inviter_name, 'Phillip');
      assert.equal(invite.accept_count, 0);

      // Unlimited accepts within 24 hours
      const firstAccept = (await db.query(`SELECT * FROM public.accept_member_invite('${'b'.repeat(64)}', 'guest-1')`)).rows[0];
      const secondAccept = (await db.query(`SELECT * FROM public.accept_member_invite('${'b'.repeat(64)}', 'guest-2')`)).rows[0];
      assert.equal(firstAccept.accept_count, 1);
      assert.equal(secondAccept.accept_count, 2);
      assert.equal(secondAccept.kakao_url, 'https://open.kakao.com/o/test');
      assert.equal(secondAccept.kakao_code, 'stime26');
      assert.equal(secondAccept.discord_url, 'https://discord.gg/test');

      // Revoking immediately blocks subsequent accepts
      const revoked = (await db.query(`SELECT * FROM public.revoke_member_invite('${invite.id}')`)).rows[0];
      assert.ok(revoked.revoked_at);
      const afterRevoke = (await db.query(`SELECT * FROM public.accept_member_invite('${'b'.repeat(64)}', 'guest-3')`)).rows;
      assert.equal(afterRevoke.length, 0);
    } finally {
      await db.exec('RESET ROLE');
    }
  });
  await t.test('map_markers enforces public read for anon/users and admin-only writes', async () => {
    const publicMarker = (await asUser(
      db,
      admin,
      `INSERT INTO public.map_markers (dimension, category, title, description, builder_name, x, y, z, is_public)
       VALUES ('overworld', 'town', 'Spawn Plaza', 'Central square', 'StimeMC', 0, 68, 0, true)
       RETURNING id, title, is_public`,
    )).rows[0];
    const hiddenMarker = (await asUser(
      db,
      admin,
      `INSERT INTO public.map_markers (dimension, category, title, description, builder_name, x, y, z, is_public)
       VALUES ('nether', 'nether_hub', 'Admin Base', 'Private draft', 'Admin', 120, 128, -40, false)
       RETURNING id`,
    )).rows[0];

    await db.exec('SET ROLE anon');
    try {
      const anonRows = (await db.query('SELECT id, title FROM public.map_markers')).rows;
      assert.deepEqual(anonRows.map((r) => r.id), [publicMarker.id]);
      await assert.rejects(() =>
        db.query(`INSERT INTO public.map_markers (dimension, category, title, x, z) VALUES ('overworld', 'build', 'Hack', 1, 1)`),
      );
    } finally {
      await db.exec('RESET ROLE');
    }

    const userRows = (await asUser(db, owner, 'SELECT id FROM public.map_markers')).rows;
    assert.deepEqual(userRows.map((r) => r.id), [publicMarker.id]);
    await assert.rejects(() =>
      asUser(db, owner, `INSERT INTO public.map_markers (dimension, category, title, x, z) VALUES ('overworld', 'build', 'Nope', 10, 10)`),
    );
    await asUser(db, owner, `DELETE FROM public.map_markers WHERE id = '${publicMarker.id}'`);
    assert.equal((await asUser(db, admin, 'SELECT count(*)::int AS c FROM public.map_markers')).rows[0].c, 2);

    const adminRows = (await asUser(db, admin, 'SELECT id FROM public.map_markers ORDER BY created_at ASC')).rows;
    assert.equal(adminRows.length, 2);
    assert.ok(adminRows.some((r) => r.id === hiddenMarker.id));

    await asUser(db, admin, `DELETE FROM public.map_markers WHERE id IN ('${publicMarker.id}', '${hiddenMarker.id}')`);
    assert.equal((await asUser(db, admin, 'SELECT count(*)::int AS c FROM public.map_markers')).rows[0].c, 0);
  });
});
