BEGIN;

CREATE TABLE IF NOT EXISTS public.map_markers (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  dimension text NOT NULL CHECK (dimension IN ('overworld', 'nether', 'the_end')),
  category text NOT NULL CHECK (category IN ('town', 'build', 'farm', 'nether_hub', 'landmark')),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 60),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 400),
  builder_name text NOT NULL DEFAULT '' CHECK (char_length(builder_name) <= 40),
  x integer NOT NULL CHECK (x BETWEEN -30000000 AND 30000000),
  y integer NOT NULL DEFAULT 64 CHECK (y BETWEEN -64 AND 320),
  z integer NOT NULL CHECK (z BETWEEN -30000000 AND 30000000),
  is_public boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS map_markers_dim_idx
  ON public.map_markers (dimension, is_public, created_at DESC);

ALTER TABLE public.map_markers ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.map_markers FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.map_markers TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.map_markers TO authenticated;
GRANT ALL ON TABLE public.map_markers TO service_role;

DROP POLICY IF EXISTS map_markers_anon_read ON public.map_markers;
CREATE POLICY map_markers_anon_read ON public.map_markers
  FOR SELECT TO anon
  USING (is_public = true);

DROP POLICY IF EXISTS map_markers_auth_read ON public.map_markers;
CREATE POLICY map_markers_auth_read ON public.map_markers
  FOR SELECT TO authenticated
  USING (is_public = true OR (SELECT public.is_support_admin()));

DROP POLICY IF EXISTS map_markers_admin_insert ON public.map_markers;
CREATE POLICY map_markers_admin_insert ON public.map_markers
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_support_admin()));

DROP POLICY IF EXISTS map_markers_admin_update ON public.map_markers;
CREATE POLICY map_markers_admin_update ON public.map_markers
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_support_admin()))
  WITH CHECK ((SELECT public.is_support_admin()));

DROP POLICY IF EXISTS map_markers_admin_delete ON public.map_markers;
CREATE POLICY map_markers_admin_delete ON public.map_markers
  FOR DELETE TO authenticated
  USING ((SELECT public.is_support_admin()));

NOTIFY pgrst, 'reload schema';

COMMIT;
