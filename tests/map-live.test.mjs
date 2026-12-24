import assert from 'node:assert/strict';
import test from 'node:test';
import {
  blockToChunk,
  blockToLatLngCoords,
  blockToRegion,
  canonicalizeStructureType,
  convertPortalCoords,
  detectPlayerEdition,
  distanceBlocks,
  formatRelativeSyncTime,
  formatStructureVariant,
  isSlimeChunk,
  latLngToBlockCoords,
  normalizeSlimeChunksPayload,
  normalizeSquaremapPlayers,
  normalizeStructuresPayload,
  parseStoredMapPrefs,
  serializeMapPrefs,
  validateMapMarkerInput,
  validateTileProxyPath,
} from '../app/shared/mapProtocol.mjs';
import {
  handleCreateMapMarker,
  handleDeleteMapMarker,
  handleGetMapLive,
  handleGetMapTile,
  resolveMapOrigin,
} from '../app/server/mapRoutes.mjs';

test('Squaremap L.CRS.Simple projection & Chunkbase chunk/region math stay exact across negative coords', () => {
  const ll = blockToLatLngCoords(124, -318, 3);
  assert.deepEqual(ll, { lat: 39.75, lng: 15.5 });
  assert.deepEqual(latLngToBlockCoords(ll.lat, ll.lng, 3), { x: 124, z: -318 });

  assert.deepEqual(blockToChunk(-1, -16), { cx: -1, cz: -1 });
  assert.deepEqual(blockToChunk(0, 15), { cx: 0, cz: 0 });
  assert.deepEqual(blockToRegion(-1, -512), { rx: -1, rz: -1, file: 'r.-1.-1.mca' });
  assert.deepEqual(blockToRegion(511, 512), { rx: 0, rz: 1, file: 'r.0.1.mca' });
});

test('Floodgate Bedrock detection handles zero-high-bits UUID and dot prefix accurately', () => {
  assert.equal(detectPlayerEdition('00000000-0000-0000-0009-01f3a4b5c6d7', 'Steve'), 'bedrock');
  assert.equal(detectPlayerEdition('12345678-1234-4321-8765-123456789abc', '.BedrockUser'), 'bedrock');
  assert.equal(detectPlayerEdition('550e8400-e29b-41d4-a716-446655440000', 'Phillip'), 'java');
});

test('tile proxy path validator allows only Squaremap public paths and blocks players.json or traversal', () => {
  assert.deepEqual(validateTileProxyPath(['settings.json']), { path: 'settings.json', kind: 'settings' });
  assert.deepEqual(validateTileProxyPath(['structures.json']), { path: 'structures.json', kind: 'structures' });
  assert.deepEqual(validateTileProxyPath(['minecraft_overworld', 'settings.json']), {
    path: 'minecraft_overworld/settings.json',
    kind: 'settings',
  });
  assert.deepEqual(validateTileProxyPath(['minecraft_overworld', '3', '0_-1.png']), {
    path: 'minecraft_overworld/3/0_-1.png',
    kind: 'tile',
  });

  assert.equal(validateTileProxyPath(['players.json']), null);
  assert.equal(validateTileProxyPath(['minecraft_overworld', 'live', 'players.json']), null);
  assert.equal(validateTileProxyPath(['..', 'secrets', 'map-origin-token']), null);
  assert.equal(validateTileProxyPath(['minecraft_overworld', '9', '0_0.png']), null);
  assert.equal(validateTileProxyPath(['unknown_world', '3', '0_0.png']), null);
});

test('normalizeSquaremapPlayers filters by dimension, skips hidden entries, and masks in hidden mode', () => {
  const raw = {
    max: 20,
    players: [
      {
        name: 'Phillip',
        uuid: '550e8400-e29b-41d4-a716-446655440000',
        world: 'minecraft_overworld',
        x: 124.25,
        y: 72,
        z: -318.44,
        yaw: 90,
      },
      {
        name: '.AlexBE',
        uuid: '00000000-0000-0000-0009-000000000123',
        world: 'minecraft_overworld',
        x: -16,
        y: 65,
        z: -16,
        yaw: 180,
      },
      {
        name: 'HiddenUser',
        uuid: '660e8400-e29b-41d4-a716-446655440001',
        world: 'minecraft_overworld',
      },
      {
        name: 'NetherRunner',
        uuid: '770e8400-e29b-41d4-a716-446655440002',
        world: 'minecraft_the_nether',
        x: 50,
        y: 64,
        z: -20,
        yaw: 0,
      },
    ],
  };

  const pub = normalizeSquaremapPlayers(raw, { dimension: 'overworld', visibility: 'public' });
  assert.equal(pub.totalOnline, 4);
  assert.equal(pub.playerCount, 3);
  assert.equal(pub.dimensionCounts.nether, 1);
  assert.equal(pub.players.length, 2);
  assert.equal(pub.players[0].edition, 'bedrock');
  assert.equal(pub.players[1].edition, 'java');

  const masked = normalizeSquaremapPlayers(raw, { dimension: 'overworld', visibility: 'hidden' });
  assert.equal(masked.totalOnline, 4);
  assert.equal(masked.playerCount, 3);
  assert.deepEqual(masked.players, []);
});

test('resolveMapOrigin never falls back to localhost on Vercel', () => {
  assert.deepEqual(resolveMapOrigin({ VERCEL: '1' }), { url: null, source: 'offline' });
  assert.deepEqual(resolveMapOrigin({}), { url: 'http://127.0.0.1:8080', source: 'local' });
  assert.deepEqual(resolveMapOrigin({ MAP_ORIGIN_URL: 'https://map-tiles.stimemc.xyz/', VERCEL: '1' }), {
    url: 'https://map-tiles.stimemc.xyz',
    source: 'origin',
  });
});

test('handleGetMapLive forwards X-Map-Origin-Token, enforces privacy mode, and gracefully degrades on failure', async () => {
  const seenHeaders = {};
  const fakeFetch = async (url, init) => {
    seenHeaders[url] = init?.headers ?? {};
    if (String(url).endsWith('/tiles/players.json')) {
      return new Response(
        JSON.stringify({
          max: 20,
          players: [
            {
              name: 'Phillip',
              uuid: '550e8400-e29b-41d4-a716-446655440000',
              world: 'minecraft_overworld',
              x: 10,
              y: 70,
              z: -20,
              yaw: 45,
            },
          ],
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    }
    return new Response(
      JSON.stringify({ spawn: { x: -16, z: -16 }, zoom: { def: 2, max: 3, extra: 2 } }),
      { status: 200, headers: { 'content-type': 'application/json' } },
    );
  };

  const env = {
    VERCEL: '1',
    MAP_ORIGIN_URL: 'https://map-tiles.stimemc.xyz',
    MAP_ORIGIN_TOKEN: 'origin-test-header-value',
    MAP_PLAYER_VISIBILITY: 'public',
  };

  const res = await handleGetMapLive(
    new Request('https://stimemc.xyz/api/map/live?dim=overworld'),
    env,
    { fetchImpl: fakeFetch, createPublicClient: () => null },
  );
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'public, s-maxage=3, stale-while-revalidate=5');
  assert.equal(
    seenHeaders['https://map-tiles.stimemc.xyz/tiles/players.json']['X-Map-Origin-Token'],
    'origin-test-header-value',
  );
  const body = await res.json();
  assert.equal(body.online, true);
  assert.deepEqual(body.spawn, { x: -16, z: -16 });
  assert.equal(body.players.length, 1);

  const hiddenRes = await handleGetMapLive(
    new Request('https://stimemc.xyz/api/map/live?dim=overworld'),
    { ...env, MAP_PLAYER_VISIBILITY: 'hidden' },
    { fetchImpl: fakeFetch, createPublicClient: () => null },
  );
  assert.equal(hiddenRes.headers.get('cache-control'), 'no-store');
  const hiddenBody = await hiddenRes.json();
  assert.equal(hiddenBody.totalOnline, 1);
  assert.deepEqual(hiddenBody.players, []);

  const offlineRes = await handleGetMapLive(
    new Request('https://stimemc.xyz/api/map/live?dim=overworld'),
    env,
    {
      fetchImpl: async () => {
        throw new Error('timeout');
      },
      createPublicClient: () => null,
    },
  );
  assert.equal(offlineRes.status, 200);
  const offlineBody = await offlineRes.json();
  assert.equal(offlineBody.online, false);
  assert.deepEqual(offlineBody.players, []);
});

test('handleGetMapTile blocks players.json and validates upstream PNG content-type', async () => {
  const blocked = await handleGetMapTile(
    new Request('https://stimemc.xyz/api/map/tiles/players.json'),
    ['players.json'],
    { MAP_ORIGIN_URL: 'https://map-tiles.stimemc.xyz' },
  );
  assert.equal(blocked.status, 403);

  const pngBytes = new Uint8Array([137, 80, 78, 71]);
  const tileRes = await handleGetMapTile(
    new Request('https://stimemc.xyz/api/map/tiles/minecraft_overworld/3/0_-1.png'),
    ['minecraft_overworld', '3', '0_-1.png'],
    { MAP_ORIGIN_URL: 'https://map-tiles.stimemc.xyz' },
    {
      fetchImpl: async () =>
        new Response(pngBytes, { status: 200, headers: { 'content-type': 'image/png' } }),
    },
  );
  assert.equal(tileRes.status, 200);
  assert.equal(tileRes.headers.get('content-type'), 'image/png');
  assert.equal(tileRes.headers.get('x-content-type-options'), 'nosniff');

  const wrongMime = await handleGetMapTile(
    new Request('https://stimemc.xyz/api/map/tiles/minecraft_overworld/3/0_-1.png'),
    ['minecraft_overworld', '3', '0_-1.png'],
    { MAP_ORIGIN_URL: 'https://map-tiles.stimemc.xyz' },
    {
      fetchImpl: async () =>
        new Response('<html>oops</html>', { status: 200, headers: { 'content-type': 'text/html' } }),
    },
  );
  assert.equal(wrongMime.status, 502);
});

test('official waypoints take only a name and selected map position', () => {
  const point = { dimension: 'overworld', title: '  Plaza ', x: 0, z: -72 };
  const result = validateMapMarkerInput(point);
  assert.equal(result.ok, true);
  assert.equal(result.value.category, 'landmark');
  assert.equal(result.value.title, 'Plaza');
  assert.equal(validateMapMarkerInput({ ...point, builderName: 'custom' }).ok, false);
  assert.equal(validateMapMarkerInput({ ...point, description: 'custom' }).ok, false);
  assert.equal(validateMapMarkerInput({ ...point, category: 'farm' }).ok, false);
});

test('official waypoints reject private submissions instead of publishing them', () => {
  const waypoint = { dimension: 'overworld', title: 'Spawn', x: 0, z: 0 };
  assert.equal(validateMapMarkerInput({ ...waypoint, isPublic: false }).ok, false);
  assert.equal(validateMapMarkerInput({ ...waypoint, isPublic: true }).ok, true);
});

test('marker create/delete routes require same-origin admin auth and validate marker schema', async () => {
  assert.equal(validateMapMarkerInput({ dimension: 'overworld', category: 'town', title: '', x: 0, z: 0 }).ok, false);
  assert.equal(
    validateMapMarkerInput({ dimension: 'overworld', category: 'landmark', title: 'Spawn', x: 0, z: 0 }).ok,
    true,
  );

  const crossSite = await handleCreateMapMarker(
    new Request('https://stimemc.xyz/api/map/markers', {
      method: 'POST',
      headers: { origin: 'https://evil.example', 'content-type': 'application/json' },
      body: JSON.stringify({ dimension: 'overworld', title: 'Spawn', x: 0, z: 0 }),
    }),
    {},
    { createServiceClient: () => ({}), authorizeAdmin: async () => ({ ok: true, email: 'a@b.c' }) },
  );
  assert.equal(crossSite.status, 403);

  const unauth = await handleCreateMapMarker(
    new Request('https://stimemc.xyz/api/map/markers', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ dimension: 'overworld', title: 'Spawn', x: 0, z: 0 }),
    }),
    {},
    { createServiceClient: () => ({}), authorizeAdmin: async () => ({ ok: false, email: null }) },
  );
  assert.equal(unauth.status, 401);

  const badDeleteId = await handleDeleteMapMarker(
    new Request('https://stimemc.xyz/api/map/markers/not-a-uuid', { method: 'DELETE' }),
    'not-a-uuid',
    {},
    { createServiceClient: () => ({}), authorizeAdmin: async () => ({ ok: true, email: 'a@b.c' }) },
  );
  assert.equal(badDeleteId.status, 400);
});

test('structures.json normalizer deduplicates, canonicalizes Terralith variants, and proxies cleanly', async () => {
  assert.equal(canonicalizeStructureType('abandoned_camp_forest'), 'abandoned_camp');
  assert.equal(formatStructureVariant('minecraft:village_plains', 'ko'), '평원');
  assert.equal(formatStructureVariant('minecraft:mineshaft', 'ko'), '');
  assert.equal(formatStructureVariant('minecraft:cave_spider', 'ko'), '동굴 거미');
  assert.equal(formatStructureVariant('minecraft:blaze', 'ko'), '블레이즈');
  assert.equal(formatStructureVariant('terralith:underground/old_refinery', 'ko'), 'Terralith · 구 정유소');
  assert.equal(distanceBlocks(0, 0, 30, 40), 50);

  const normalized = normalizeStructuresPayload({
    version: 1,
    generatedAt: '2026-12-09T13:02:57Z',
    worlds: {
      minecraft_overworld: [
        { type: 'village', rawId: 'minecraft:village_plains', x: -149, z: 100 },
        { type: 'village', rawId: 'minecraft:village_plains', x: -149, z: 100 },
        { type: 'abandoned_camp_forest', rawId: 'minecraft:abandoned_camp_forest', x: 76, z: 252 },
        { type: 'spawner', rawId: 'minecraft:skeleton', x: -25, y: -38, z: 96 },
        { type: 'spawner', rawId: 'minecraft:cave_spider', x: -25, y: -12, z: 96 },
        { type: 'amethyst_geode', rawId: 'minecraft:amethyst_geode', x: -120, y: 32, z: -131 },
      ],
      minecraft_the_nether: [{ type: 'fortress', rawId: 'minecraft:fortress', x: 192, z: -96 }],
      minecraft_the_end: [],
    },
  });

  assert.equal(normalized.worlds.overworld.length, 5);
  assert.equal(normalized.worlds.overworld[0].y, null);
  assert.equal(normalized.worlds.overworld[1].type, 'abandoned_camp');
  assert.equal(normalized.worlds.overworld[2].y, -38);
  assert.equal(normalized.worlds.overworld[3].y, -12);
  assert.equal(normalized.worlds.overworld[4].type, 'amethyst_geode');
  assert.equal(normalized.worlds.nether.length, 1);

  const proxyRes = await handleGetMapTile(
    new Request('https://stimemc.xyz/api/map/tiles/structures.json'),
    ['structures.json'],
    { MAP_ORIGIN_URL: 'https://map-tiles.stimemc.xyz' },
    {
      fetchImpl: async () =>
        new Response(JSON.stringify({ version: 1, worlds: {} }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
    },
  );
  assert.equal(proxyRes.status, 200);
  assert.equal(proxyRes.headers.get('cache-control'), 'public, max-age=300, s-maxage=900');
});

test('slime-chunks.json bitset decoder matches row-major LSB-first spec and proxies safely', async () => {
  // 4x2 grid: cx in [-2..1], cz in [-1..0] -> 8 bits = 1 byte
  // Set (cx=-2, cz=-1) -> idx 0 (bit 0 = 1)
  // Set (cx=1, cz=-1)  -> idx 3 (bit 3 = 8)
  // Set (cx=0, cz=0)   -> idx 6 (bit 6 = 64)
  const bits = Buffer.from([1 | 8 | 64]).toString('base64');
  const slime = normalizeSlimeChunksPayload({
    version: 1,
    generatedAt: '2026-12-09T13:30:00Z',
    minChunkX: -2,
    maxChunkX: 1,
    minChunkZ: -1,
    maxChunkZ: 0,
    slimeCount: 3,
    bits,
  });

  assert.ok(slime);
  assert.equal(slime.width, 4);
  assert.equal(slime.height, 2);
  assert.equal(isSlimeChunk(slime, -2, -1), true);
  assert.equal(isSlimeChunk(slime, -1, -1), false);
  assert.equal(isSlimeChunk(slime, 1, -1), true);
  assert.equal(isSlimeChunk(slime, 0, 0), true);
  assert.equal(isSlimeChunk(slime, 1, 0), false);
  assert.equal(isSlimeChunk(slime, 2, 0), false); // out of bounds

  assert.equal(normalizeSlimeChunksPayload({ minChunkX: 0, maxChunkX: 50000, minChunkZ: 0, maxChunkZ: 0, bits }), null);
  assert.equal(normalizeSlimeChunksPayload({ minChunkX: 0, maxChunkX: 10, minChunkZ: 0, maxChunkZ: 10, bits: '' }), null);

  const proxyRes = await handleGetMapTile(
    new Request('https://stimemc.xyz/api/map/tiles/slime-chunks.json'),
    ['slime-chunks.json'],
    { MAP_ORIGIN_URL: 'https://map-tiles.stimemc.xyz' },
    {
      fetchImpl: async () =>
        new Response(JSON.stringify({ version: 1, minChunkX: -2, maxChunkX: 1, minChunkZ: -1, maxChunkZ: 0, slimeCount: 3, bits }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
    },
  );
  assert.equal(proxyRes.status, 200);
  assert.equal(proxyRes.headers.get('cache-control'), 'public, max-age=300, s-maxage=900');
});

test('portal 1:8 conversion, relative sync timestamps, and stored map prefs work accurately', () => {
  assert.deepEqual(convertPortalCoords('overworld', -149, 100), {
    targetDim: 'nether',
    x: -19,
    z: 12,
  });
  assert.deepEqual(convertPortalCoords('nether', -19, 12), {
    targetDim: 'overworld',
    x: -152,
    z: 96,
  });
  assert.equal(convertPortalCoords('the_end', 100, 100), null);

  const now = Date.parse('2026-12-10T10:00:00Z');
  assert.equal(formatRelativeSyncTime('2026-12-10T09:59:30Z', 'ko', now), '방금 전');
  assert.equal(formatRelativeSyncTime('2026-12-10T09:48:00Z', 'ko', now), '12분 전');
  assert.equal(formatRelativeSyncTime('2026-12-10T07:00:00Z', 'en', now), '3h ago');
  assert.equal(formatRelativeSyncTime('invalid', 'ko', now), '');

  const serialized = serializeMapPrefs({
    showChunkGrid: false,
    showRegionGrid: true,
    showSlimeChunks: true,
    showStructures: true,
    showWaypoints: false,
    disabledStructTypes: ['mineshaft', 'spawner'],
  });
  assert.deepEqual(parseStoredMapPrefs(serialized), {
    showChunkGrid: false,
    showRegionGrid: true,
    showSlimeChunks: true,
    showStructures: true,
    showWaypoints: false,
    disabledStructTypes: ['mineshaft', 'spawner'],
  });
  assert.equal(parseStoredMapPrefs('not-json'), null);
});
