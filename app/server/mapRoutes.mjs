import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { isSameOriginRequest, readSmallJson } from './requestSecurity.mjs';
import { authorizeAdminRequest, createServiceSupabaseClient } from './inviteSecurity.mjs';
import { assertPublicSupabaseKey } from '../shared/publicSupabaseConfig.mjs';
import {
  DEFAULT_WORLD_SPAWN,
  DEFAULT_WORLD_ZOOM,
  formatMarkerRow,
  getDimensionMeta,
  normalizeDimension,
  normalizePlayerVisibility,
  normalizeSquaremapPlayers,
  normalizeWorldSettings,
  validateMapMarkerInput,
  validateTileProxyPath,
} from '../shared/mapProtocol.mjs';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const LOCAL_SQUAREMAP_ORIGIN = 'http://127.0.0.1:8080';

function jsonResponse(data, status = 200, cacheControl = 'no-store') {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': cacheControl,
      'x-content-type-options': 'nosniff',
    },
  });
}

function isMissingMarkersTableError(error) {
  const code = error?.code ?? '';
  const msg = String(error?.message ?? '');
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    /map_markers|does not exist|schema cache/i.test(msg)
  );
}

export function resolveMapOrigin(environment = process.env) {
  const raw = typeof environment?.MAP_ORIGIN_URL === 'string' ? environment.MAP_ORIGIN_URL.trim() : '';
  if (raw) {
    try {
      const parsed = new URL(raw);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return {
          url: parsed.origin + parsed.pathname.replace(/\/+$/, ''),
          source: 'origin',
        };
      }
    } catch {
      return { url: null, source: 'offline' };
    }
    return { url: null, source: 'offline' };
  }

  // On non-Vercel local/Tailscale hosts, allow seamless loopback connection to Squaremap 127.0.0.1:8080.
  if (environment?.VERCEL !== '1') {
    return { url: LOCAL_SQUAREMAP_ORIGIN, source: 'local' };
  }

  return { url: null, source: 'offline' };
}

function createOptionalPublicSupabaseClient(environment = process.env) {
  const url = environment?.NEXT_PUBLIC_SUPABASE_URL;
  const key = environment?.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  assertPublicSupabaseKey(key);
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

async function fetchPublicMarkers(dimension, client) {
  if (!client) return [];
  try {
    const { data, error } = await client
      .from('map_markers')
      .select('id, dimension, category, title, description, builder_name, x, y, z, is_public, created_at')
      .eq('dimension', dimension)
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .limit(200);

    if (error || !Array.isArray(data)) return [];
    return data.map(formatMarkerRow);
  } catch {
    return [];
  }
}

async function fetchOriginJson(url, { token = '', timeoutMs = 3000, fetchImpl = fetch } = {}) {
  const headers = { accept: 'application/json' };
  if (token) {
    headers['X-Map-Origin-Token'] = token;
  }
  const response = await fetchImpl(url, {
    method: 'GET',
    headers,
    signal: AbortSignal.timeout(timeoutMs),
    cache: 'no-store',
  });
  if (!response.ok) {
    return { ok: false, status: response.status, data: null };
  }
  const data = await response.json();
  return { ok: true, status: response.status, data };
}

export async function handleGetMapLive(
  request,
  environment = process.env,
  {
    preview = false,
    fetchImpl = fetch,
    createPublicClient = createOptionalPublicSupabaseClient,
  } = {},
) {
  const parsedUrl = new URL(request.url);
  const dimension = normalizeDimension(parsedUrl.searchParams.get('dim'));
  const dimMeta = getDimensionMeta(dimension);
  const visibility = normalizePlayerVisibility(environment?.MAP_PLAYER_VISIBILITY);
  const origin = resolveMapOrigin(environment);
  const token = typeof environment?.MAP_ORIGIN_TOKEN === 'string' ? environment.MAP_ORIGIN_TOKEN.trim() : '';

  const publicClient = createPublicClient(environment);
  if (preview) {
    return jsonResponse({
      online: false, source: 'preview', dimension, worldKey: dimMeta.worldKey,
      visibility: 'hidden', serviceState: 'preparing', players: [], dimensionCounts: {},
      totalOnline: null, playerCount: null, maxPlayers: null, markers: [],
      spawn: { x: -16, z: -16 }, zoom: { def: 2, max: 3, extra: 2 },
    }, 200, 'no-store');
  }
  const markersPromise = fetchPublicMarkers(dimension, publicClient);

  let online = false;
  let playerData = normalizeSquaremapPlayers(null, { dimension, visibility });
  let worldSettings = { spawn: { ...DEFAULT_WORLD_SPAWN }, zoom: { ...DEFAULT_WORLD_ZOOM } };

  if (origin.url) {
    const [playersResult, settingsResult] = await Promise.allSettled([
      fetchOriginJson(`${origin.url}/tiles/players.json`, { token, timeoutMs: 3000, fetchImpl }),
      fetchOriginJson(`${origin.url}/tiles/${dimMeta.worldKey}/settings.json`, { timeoutMs: 2500, fetchImpl }),
    ]);

    if (playersResult.status === 'fulfilled' && playersResult.value.ok) {
      online = true;
      playerData = normalizeSquaremapPlayers(playersResult.value.data, { dimension, visibility });
    }
    if (settingsResult.status === 'fulfilled' && settingsResult.value.ok) {
      worldSettings = normalizeWorldSettings(settingsResult.value.data);
    }
  }

  const markers = await markersPromise;
  const cacheControl =
    online && visibility === 'public'
      ? 'public, s-maxage=3, stale-while-revalidate=5'
      : 'no-store';

  return jsonResponse(
    {
      online,
      source: online ? origin.source : 'offline',
      dimension,
      worldKey: dimMeta.worldKey,
      visibility,
      updatedAt: new Date().toISOString(),
      maxPlayers: playerData.maxPlayers,
      totalOnline: playerData.totalOnline,
      playerCount: playerData.playerCount,
      dimensionCounts: playerData.dimensionCounts,
      spawn: worldSettings.spawn,
      zoom: worldSettings.zoom,
      players: playerData.players,
      markers,
    },
    200,
    cacheControl,
  );
}

export async function handleGetMapTile(
  request,
  segments,
  environment = process.env,
  { fetchImpl = fetch } = {},
) {
  void request;
  const validated = validateTileProxyPath(segments);
  if (!validated) {
    return jsonResponse({ error: 'Forbidden map resource path.' }, 403, 'no-store');
  }

  const origin = resolveMapOrigin(environment);
  if (!origin.url) {
    return jsonResponse({ error: 'Map origin unavailable.' }, 503, 'no-store');
  }

  try {
    const upstream = await fetchImpl(`${origin.url}/tiles/${validated.path}`, {
      method: 'GET',
      signal: AbortSignal.timeout(4000),
      cache: 'no-store',
    });

    if (upstream.status === 404) {
      return new Response(null, {
        status: 404,
        headers: {
          'cache-control': validated.kind === 'tile' ? 'public, max-age=60, s-maxage=120' : 'no-store',
          'x-content-type-options': 'nosniff',
        },
      });
    }

    if (!upstream.ok) {
      return jsonResponse({ error: 'Upstream tile error.' }, 502, 'no-store');
    }

    const upstreamType = (upstream.headers.get('content-type') || '').toLowerCase();
    const expectedType = validated.kind === 'tile' ? 'image/png' : 'application/json';
    if (!upstreamType.startsWith(expectedType)) {
      return jsonResponse({ error: 'Unexpected upstream content type.' }, 502, 'no-store');
    }

    const body = await upstream.arrayBuffer();
    const cacheControl =
      validated.kind === 'tile' || validated.kind === 'structures' || validated.kind === 'slime'
        ? 'public, max-age=300, s-maxage=900'
        : validated.kind === 'settings'
          ? 'public, max-age=60, s-maxage=300'
          : 'no-store';

    return new Response(body, {
      status: 200,
      headers: {
        'content-type': validated.kind === 'tile' ? 'image/png' : 'application/json; charset=utf-8',
        'cache-control': cacheControl,
        'x-content-type-options': 'nosniff',
      },
    });
  } catch {
    return jsonResponse({ error: 'Map tile origin timeout.' }, 504, 'no-store');
  }
}

export async function handleGetMapMarkers(
  request,
  environment = process.env,
  {
    createPublicClient = createOptionalPublicSupabaseClient,
    createServiceClient = createServiceSupabaseClient,
    authorizeAdmin = authorizeAdminRequest,
  } = {},
) {
  const parsedUrl = new URL(request.url);
  const rawDim = parsedUrl.searchParams.get('dim');
  const filterDim = rawDim ? normalizeDimension(rawDim) : null;

  const hasAuthHeader = Boolean(request.headers.get('authorization'));
  let isAdmin = false;
  let client = null;

  if (hasAuthHeader) {
    const serviceClient = createServiceClient(environment);
    if (serviceClient) {
      const auth = await authorizeAdmin(serviceClient, request);
      if (auth.ok) {
        isAdmin = true;
        client = serviceClient;
      }
    }
  }

  if (!client) {
    client = createPublicClient(environment);
  }
  if (!client) {
    return jsonResponse({ markers: [], isAdmin, schemaReady: false }, 200, 'no-store');
  }

  let query = client
    .from('map_markers')
    .select('id, dimension, category, title, description, builder_name, x, y, z, is_public, created_at')
    .order('created_at', { ascending: false })
    .limit(200);

  if (filterDim) query = query.eq('dimension', filterDim);
  if (!isAdmin) query = query.eq('is_public', true);

  const { data, error } = await query;
  if (error) {
    if (isMissingMarkersTableError(error)) {
      return jsonResponse({ markers: [], isAdmin, schemaReady: false }, 200, 'no-store');
    }
    return jsonResponse({ error: '마커 목록을 불러오지 못했습니다.' }, 500, 'no-store');
  }

  return jsonResponse(
    {
      markers: Array.isArray(data) ? data.map(formatMarkerRow) : [],
      isAdmin,
      schemaReady: true,
    },
    200,
    isAdmin ? 'no-store' : 'public, s-maxage=15, stale-while-revalidate=30',
  );
}

export async function handleCreateMapMarker(
  request,
  environment = process.env,
  {
    createServiceClient = createServiceSupabaseClient,
    authorizeAdmin = authorizeAdminRequest,
  } = {},
) {
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: 'Forbidden.' }, 403);
  }

  const client = createServiceClient(environment);
  if (!client) {
    return jsonResponse({ error: '서버 데이터베이스가 설정되지 않았습니다.' }, 503);
  }

  const auth = await authorizeAdmin(client, request);
  if (!auth.ok) {
    return jsonResponse({ error: '관리자 권한이 필요합니다.' }, 401);
  }

  let body;
  try {
    body = await readSmallJson(request, 4096);
  } catch (error) {
    return jsonResponse({ error: 'Invalid request body.' }, error.status ?? 400);
  }

  const validated = validateMapMarkerInput(body);
  if (!validated.ok) {
    return jsonResponse({ error: validated.error }, 400);
  }

  const v = validated.value;
  const { data, error } = await client
    .from('map_markers')
    .insert({
      dimension: v.dimension,
      category: v.category,
      title: v.title,
      description: v.description,
      builder_name: v.builderName,
      x: v.x,
      y: v.y,
      z: v.z,
      is_public: v.isPublic,
    })
    .select('id, dimension, category, title, description, builder_name, x, y, z, is_public, created_at')
    .single();

  if (error) {
    if (isMissingMarkersTableError(error)) {
      return jsonResponse(
        { error: 'map_markers 마이그레이션 적용이 필요합니다.', code: 'SCHEMA_NOT_READY' },
        503,
      );
    }
    return jsonResponse({ error: '마커를 저장하지 못했습니다.' }, 500);
  }

  return jsonResponse({ marker: formatMarkerRow(data) }, 201);
}

export async function handleDeleteMapMarker(
  request,
  markerId,
  environment = process.env,
  {
    createServiceClient = createServiceSupabaseClient,
    authorizeAdmin = authorizeAdminRequest,
  } = {},
) {
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: 'Forbidden.' }, 403);
  }

  if (typeof markerId !== 'string' || !UUID_RE.test(markerId.trim())) {
    return jsonResponse({ error: '올바른 마커 ID가 아닙니다.' }, 400);
  }

  const client = createServiceClient(environment);
  if (!client) {
    return jsonResponse({ error: '서버 데이터베이스가 설정되지 않았습니다.' }, 503);
  }

  const auth = await authorizeAdmin(client, request);
  if (!auth.ok) {
    return jsonResponse({ error: '관리자 권한이 필요합니다.' }, 401);
  }

  const { data, error } = await client
    .from('map_markers')
    .delete()
    .eq('id', markerId.trim())
    .select('id')
    .maybeSingle();

  if (error) {
    if (isMissingMarkersTableError(error)) {
      return jsonResponse(
        { error: 'map_markers 마이그레이션 적용이 필요합니다.', code: 'SCHEMA_NOT_READY' },
        503,
      );
    }
    return jsonResponse({ error: '마커를 삭제하지 못했습니다.' }, 500);
  }

  if (!data) {
    return jsonResponse({ error: '해당 마커를 찾을 수 없습니다.' }, 404);
  }

  return jsonResponse({ deleted: true, id: data.id }, 200);
}
