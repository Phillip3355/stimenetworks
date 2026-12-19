BEGIN;

CREATE SCHEMA IF NOT EXISTS private;

-- Single-row server-only configuration for copy-proof invite creator entry & community links.
CREATE TABLE IF NOT EXISTS private.invite_gate_config (
  id integer PRIMARY KEY CHECK (id = 1),
  entry_key_hash text,
  entry_key_hint text,
  entry_key_version integer NOT NULL DEFAULT 1,
  kakao_url text NOT NULL DEFAULT '',
  kakao_code text NOT NULL DEFAULT '',
  discord_url text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by text
);

INSERT INTO private.invite_gate_config (id, kakao_url, discord_url)
VALUES (
  1,
  'https://open.kakao.com/o/giIdh0mi',
  'https://discord.gg/SMBzV6BzeE'
)
ON CONFLICT (id) DO UPDATE SET
  kakao_url = CASE
    WHEN btrim(private.invite_gate_config.kakao_url) = '' THEN EXCLUDED.kakao_url
    ELSE private.invite_gate_config.kakao_url
  END,
  discord_url = CASE
    WHEN btrim(private.invite_gate_config.discord_url) = '' THEN EXCLUDED.discord_url
    ELSE private.invite_gate_config.discord_url
  END;

REVOKE ALL ON TABLE private.invite_gate_config FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE private.invite_gate_config TO service_role;

-- 24-hour unlimited-use invite links (token hashes only; raw tokens are never stored).
CREATE TABLE IF NOT EXISTS public.member_invites (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  token_hash text NOT NULL UNIQUE,
  token_hint text NOT NULL,
  inviter_name text NOT NULL CHECK (char_length(btrim(inviter_name)) BETWEEN 1 AND 40),
  note text NOT NULL DEFAULT '' CHECK (char_length(note) <= 120),
  accept_count integer NOT NULL DEFAULT 0 CHECK (accept_count >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz
);

CREATE INDEX IF NOT EXISTS member_invites_expires_idx
  ON public.member_invites (expires_at DESC);
CREATE INDEX IF NOT EXISTS member_invites_created_idx
  ON public.member_invites (created_at DESC);

ALTER TABLE public.member_invites ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.member_invites FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.member_invites TO service_role;

-- Audit trail of invite acceptances (no personal browser PII stored).
CREATE TABLE IF NOT EXISTS public.invite_acceptances (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  invite_id uuid NOT NULL REFERENCES public.member_invites(id) ON DELETE CASCADE,
  accepted_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS invite_acceptances_invite_idx
  ON public.invite_acceptances (invite_id, accepted_at DESC);

ALTER TABLE public.invite_acceptances ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.invite_acceptances FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.invite_acceptances TO service_role;

-- 1. Read invite gate config (service_role only).
CREATE OR REPLACE FUNCTION public.get_invite_gate_config()
RETURNS TABLE (
  entry_key_hash text,
  entry_key_hint text,
  entry_key_version integer,
  kakao_url text,
  kakao_code text,
  discord_url text,
  updated_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    cfg.entry_key_hash,
    cfg.entry_key_hint,
    cfg.entry_key_version,
    cfg.kakao_url,
    cfg.kakao_code,
    cfg.discord_url,
    cfg.updated_at
  FROM private.invite_gate_config AS cfg
  WHERE cfg.id = 1;
$$;

-- 2. Update community links & Kakao entry code (service_role only).
CREATE OR REPLACE FUNCTION public.update_invite_gate_config(
  p_kakao_url text,
  p_kakao_code text,
  p_discord_url text,
  p_updated_by text
)
RETURNS TABLE (
  entry_key_hint text,
  entry_key_version integer,
  kakao_url text,
  kakao_code text,
  discord_url text,
  updated_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN QUERY
  UPDATE private.invite_gate_config AS cfg
  SET
    kakao_url = left(btrim(coalesce(p_kakao_url, '')), 500),
    kakao_code = left(btrim(coalesce(p_kakao_code, '')), 80),
    discord_url = left(btrim(coalesce(p_discord_url, '')), 500),
    updated_at = now(),
    updated_by = left(btrim(coalesce(p_updated_by, '')), 120)
  WHERE cfg.id = 1
  RETURNING
    cfg.entry_key_hint,
    cfg.entry_key_version,
    cfg.kakao_url,
    cfg.kakao_code,
    cfg.discord_url,
    cfg.updated_at;
END;
$$;

-- 3. Rotate copy-proof creator entry link key & invalidate prior creator sessions (service_role only).
CREATE OR REPLACE FUNCTION public.rotate_invite_entry_key(
  p_entry_key_hash text,
  p_entry_key_hint text,
  p_updated_by text
)
RETURNS TABLE (
  entry_key_hint text,
  entry_key_version integer,
  updated_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF p_entry_key_hash IS NULL OR char_length(btrim(p_entry_key_hash)) < 32 THEN
    RAISE EXCEPTION 'Invalid entry key hash' USING ERRCODE = '22023';
  END IF;

  RETURN QUERY
  UPDATE private.invite_gate_config AS cfg
  SET
    entry_key_hash = btrim(p_entry_key_hash),
    entry_key_hint = left(btrim(coalesce(p_entry_key_hint, '')), 32),
    entry_key_version = cfg.entry_key_version + 1,
    updated_at = now(),
    updated_by = left(btrim(coalesce(p_updated_by, '')), 120)
  WHERE cfg.id = 1
  RETURNING
    cfg.entry_key_hint,
    cfg.entry_key_version,
    cfg.updated_at;
END;
$$;

-- 4. Create 24-hour unlimited-use invite with per-actor rate limit (service_role only).
CREATE OR REPLACE FUNCTION public.create_member_invite(
  p_token_hash text,
  p_token_hint text,
  p_inviter_name text,
  p_note text,
  p_ttl_hours integer,
  p_actor_key text
)
RETURNS TABLE (
  id uuid,
  token_hint text,
  inviter_name text,
  note text,
  accept_count integer,
  created_at timestamptz,
  expires_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_ttl integer := least(168, greatest(1, coalesce(p_ttl_hours, 24)));
  v_name text := btrim(coalesce(p_inviter_name, ''));
  v_note text := left(btrim(coalesce(p_note, '')), 120);
BEGIN
  IF char_length(v_name) < 1 OR char_length(v_name) > 40 THEN
    RAISE EXCEPTION 'Invalid inviter name' USING ERRCODE = '22023';
  END IF;

  PERFORM private.consume_limit(
    'invite-create',
    coalesce(nullif(btrim(p_actor_key), ''), 'anon'),
    15,
    3600
  );

  RETURN QUERY
  INSERT INTO public.member_invites (
    token_hash,
    token_hint,
    inviter_name,
    note,
    expires_at
  )
  VALUES (
    p_token_hash,
    left(btrim(coalesce(p_token_hint, '')), 32),
    v_name,
    v_note,
    now() + make_interval(hours => v_ttl)
  )
  RETURNING
    member_invites.id,
    member_invites.token_hint,
    member_invites.inviter_name,
    member_invites.note,
    member_invites.accept_count,
    member_invites.created_at,
    member_invites.expires_at;
END;
$$;

-- 5. Preview invite metadata without exposing community URLs (service_role only).
CREATE OR REPLACE FUNCTION public.get_invite_by_hash(p_token_hash text)
RETURNS TABLE (
  id uuid,
  inviter_name text,
  note text,
  accept_count integer,
  created_at timestamptz,
  expires_at timestamptz,
  revoked_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    mi.id,
    mi.inviter_name,
    mi.note,
    mi.accept_count,
    mi.created_at,
    mi.expires_at,
    mi.revoked_at
  FROM public.member_invites AS mi
  WHERE mi.token_hash = p_token_hash
  LIMIT 1;
$$;

-- 6. Accept active 24h invite and reveal community entry links (service_role only).
CREATE OR REPLACE FUNCTION public.accept_member_invite(
  p_token_hash text,
  p_actor_key text
)
RETURNS TABLE (
  invite_id uuid,
  inviter_name text,
  expires_at timestamptz,
  accept_count integer,
  kakao_url text,
  kakao_code text,
  discord_url text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM private.consume_limit(
    'invite-accept',
    coalesce(nullif(btrim(p_actor_key), ''), 'anon'),
    30,
    3600
  );

  RETURN QUERY
  WITH accepted AS (
    UPDATE public.member_invites AS mi
    SET accept_count = mi.accept_count + 1
    WHERE mi.token_hash = p_token_hash
      AND mi.revoked_at IS NULL
      AND mi.expires_at > now()
    RETURNING mi.id, mi.inviter_name, mi.expires_at, mi.accept_count
  ),
  recorded AS (
    INSERT INTO public.invite_acceptances (invite_id)
    SELECT accepted.id FROM accepted
    RETURNING invite_acceptances.invite_id
  )
  SELECT
    a.id AS invite_id,
    a.inviter_name,
    a.expires_at,
    a.accept_count,
    coalesce(cfg.kakao_url, '') AS kakao_url,
    coalesce(cfg.kakao_code, '') AS kakao_code,
    coalesce(cfg.discord_url, '') AS discord_url
  FROM accepted AS a
  JOIN recorded AS r ON r.invite_id = a.id
  LEFT JOIN private.invite_gate_config AS cfg ON cfg.id = 1;
END;
$$;

-- 7. List all invites for admin dashboard (service_role only).
CREATE OR REPLACE FUNCTION public.list_admin_invites()
RETURNS TABLE (
  id uuid,
  token_hint text,
  inviter_name text,
  note text,
  accept_count integer,
  created_at timestamptz,
  expires_at timestamptz,
  revoked_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    mi.id,
    mi.token_hint,
    mi.inviter_name,
    mi.note,
    mi.accept_count,
    mi.created_at,
    mi.expires_at,
    mi.revoked_at
  FROM public.member_invites AS mi
  ORDER BY
    (mi.revoked_at IS NULL AND mi.expires_at > now()) DESC,
    mi.created_at DESC
  LIMIT 200;
$$;

-- 8. Revoke an invite immediately (service_role only).
CREATE OR REPLACE FUNCTION public.revoke_member_invite(p_invite_id uuid)
RETURNS TABLE (
  id uuid,
  revoked_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN QUERY
  UPDATE public.member_invites AS mi
  SET revoked_at = now()
  WHERE mi.id = p_invite_id
    AND mi.revoked_at IS NULL
  RETURNING mi.id, mi.revoked_at;
END;
$$;

REVOKE ALL ON FUNCTION
  public.get_invite_gate_config(),
  public.update_invite_gate_config(text, text, text, text),
  public.rotate_invite_entry_key(text, text, text),
  public.create_member_invite(text, text, text, text, integer, text),
  public.get_invite_by_hash(text),
  public.accept_member_invite(text, text),
  public.list_admin_invites(),
  public.revoke_member_invite(uuid)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
  public.get_invite_gate_config(),
  public.update_invite_gate_config(text, text, text, text),
  public.rotate_invite_entry_key(text, text, text),
  public.create_member_invite(text, text, text, text, integer, text),
  public.get_invite_by_hash(text),
  public.accept_member_invite(text, text),
  public.list_admin_invites(),
  public.revoke_member_invite(uuid)
TO service_role;

-- Reserve /invite and /map against report slug collisions.
ALTER TABLE public.reports DROP CONSTRAINT IF EXISTS reports_valid_input;
ALTER TABLE public.reports ADD CONSTRAINT reports_valid_input CHECK (
  char_length(slug) BETWEEN 1 AND 200
  AND slug ~ '^[A-Za-z0-9가-힣_-]+(/[A-Za-z0-9가-힣_-]+)*$'
  AND split_part(slug,'/',1) NOT IN (
    'api','_next','auth','taskboard','support','join','news','rules',
    'history','updates','recovery-guidelines','server-mechanism',
    'manual','servers','stime-legacy','new-server','invite','map'
  )
  AND char_length(btrim(content)) BETWEEN 1 AND 200000
) NOT VALID;

NOTIFY pgrst, 'reload schema';

COMMIT;
