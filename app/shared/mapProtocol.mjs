export const MAP_DIMENSIONS = Object.freeze([
  {
    id: 'overworld',
    worldKey: 'minecraft_overworld',
    labelKo: '오버월드',
    labelEn: 'Overworld',
    subtitleKo: 'Terralith · Y -64 ~ 320',
    subtitleEn: 'Terralith · Y -64 to 320',
    accent: '#4ade80',
  },
  {
    id: 'nether',
    worldKey: 'minecraft_the_nether',
    labelKo: '네더',
    labelEn: 'The Nether',
    subtitleKo: '내부 지형 · Y 0 ~ 127',
    subtitleEn: 'Interior terrain · Y 0 to 127',
    accent: '#f0783d',
  },
  {
    id: 'the_end',
    worldKey: 'minecraft_the_end',
    labelKo: '엔드',
    labelEn: 'The End',
    subtitleKo: '외부 섬 · 공허',
    subtitleEn: 'Outer islands · Void',
    accent: '#18c4c3',
  },
]);

export const MAP_MARKER_CATEGORIES = Object.freeze([
  { id: 'town', labelKo: '마을', labelEn: 'Town', color: '#18c4c3' },
  { id: 'build', labelKo: '건축물', labelEn: 'Build', color: '#4ade80' },
  { id: 'farm', labelKo: '공장', labelEn: 'Farm', color: '#f3c719' },
  { id: 'nether_hub', labelKo: '네더 허브', labelEn: 'Nether Hub', color: '#f0783d' },
  { id: 'landmark', labelKo: '랜드마크', labelEn: 'Landmark', color: '#ffffff' },
]);

export const MAP_STRUCTURE_TYPES = Object.freeze([
  // ─── Overworld: Major Vanilla & Terralith Structures ───
  { id: 'village', dims: ['overworld'], tier: 'major', labelKo: '마을', labelEn: 'Village', color: '#4ade80', glyph: 'village' },
  { id: 'fortified_village', dims: ['overworld'], tier: 'major', labelKo: '요새 마을', labelEn: 'Fortified Village', color: '#34d399', glyph: 'fortified_village' },
  { id: 'mansion', dims: ['overworld'], tier: 'major', labelKo: '산림 대저택', labelEn: 'Woodland Mansion', color: '#d97706', glyph: 'mansion' },
  { id: 'monument', dims: ['overworld'], tier: 'major', labelKo: '해저 유적', labelEn: 'Ocean Monument', color: '#22d3ee', glyph: 'monument' },
  { id: 'ancient_city', dims: ['overworld'], tier: 'major', labelKo: '고대 도시', labelEn: 'Ancient City', color: '#06b6d4', glyph: 'ancient_city' },
  { id: 'trial_chambers', dims: ['overworld'], tier: 'major', labelKo: '시련의 회당', labelEn: 'Trial Chambers', color: '#f0783d', glyph: 'trial_chambers' },
  { id: 'stronghold', dims: ['overworld'], tier: 'major', labelKo: '엔더 유적', labelEn: 'Stronghold', color: '#a3e635', glyph: 'stronghold' },
  { id: 'pillager_outpost', dims: ['overworld'], tier: 'major', labelKo: '약탈자 전초기지', labelEn: 'Pillager Outpost', color: '#f87171', glyph: 'outpost' },
  { id: 'desert_pyramid', dims: ['overworld'], tier: 'major', labelKo: '사막 피라미드', labelEn: 'Desert Temple', color: '#f3c719', glyph: 'pyramid' },
  { id: 'jungle_pyramid', dims: ['overworld'], tier: 'major', labelKo: '정글 사원', labelEn: 'Jungle Temple', color: '#86efac', glyph: 'pyramid' },
  { id: 'swamp_hut', dims: ['overworld'], tier: 'major', labelKo: '마녀 오두막', labelEn: 'Witch Hut', color: '#c084fc', glyph: 'hut' },
  { id: 'igloo', dims: ['overworld'], tier: 'major', labelKo: '이글루', labelEn: 'Igloo', color: '#bae6fd', glyph: 'igloo' },
  { id: 'shipwreck', dims: ['overworld'], tier: 'major', labelKo: '난파선', labelEn: 'Shipwreck', color: '#fbbf24', glyph: 'shipwreck' },
  { id: 'ocean_ruin', dims: ['overworld'], tier: 'minor', labelKo: '해저 폐허', labelEn: 'Ocean Ruins', color: '#38bdf8', glyph: 'ruins' },
  { id: 'buried_treasure', dims: ['overworld'], tier: 'major', labelKo: '묻힌 보물', labelEn: 'Buried Treasure', color: '#ef4444', glyph: 'treasure' },
  { id: 'trail_ruins', dims: ['overworld'], tier: 'minor', labelKo: '흔적 폐허', labelEn: 'Trail Ruins', color: '#fb923c', glyph: 'ruins' },
  { id: 'mineshaft', dims: ['overworld'], tier: 'minor', labelKo: '폐광', labelEn: 'Mineshaft', color: '#cbd5e1', glyph: 'mineshaft' },
  { id: 'ruined_portal', dims: ['overworld', 'nether'], tier: 'minor', labelKo: '폐허 차원문', labelEn: 'Ruined Portal', color: '#a855f7', glyph: 'portal' },
  // ─── Overworld: Terralith Custom Structures ───
  { id: 'spire', dims: ['overworld'], tier: 'major', labelKo: 'Terralith 첨탑', labelEn: 'Spire', color: '#60a5fa', glyph: 'tower' },
  { id: 'mage_tower', dims: ['overworld'], tier: 'major', labelKo: '마법사의 탑', labelEn: 'Mage Tower', color: '#c084fc', glyph: 'tower' },
  { id: 'desert_outpost', dims: ['overworld'], tier: 'major', labelKo: '사막 전초기지', labelEn: 'Desert Outpost', color: '#fbbf24', glyph: 'outpost' },
  { id: 'glacial_hut', dims: ['overworld'], tier: 'minor', labelKo: '빙하 오두막', labelEn: 'Glacial Hut', color: '#7dd3fc', glyph: 'hut' },
  { id: 'valley_lodge', dims: ['overworld'], tier: 'minor', labelKo: '계곡 산장', labelEn: 'Valley Lodge', color: '#a7f3d0', glyph: 'village' },
  { id: 'abandoned_camp', dims: ['overworld'], tier: 'minor', labelKo: '버려진 야영지', labelEn: 'Abandoned Camp', color: '#fdba74', glyph: 'camp' },
  { id: 'terralith_underground', dims: ['overworld'], tier: 'minor', labelKo: '지하 시설', labelEn: 'Underground Facility', color: '#94a3b8', glyph: 'underground' },
  { id: 'rubble', dims: ['overworld'], tier: 'minor', labelKo: '석재 폐허', labelEn: 'Ancient Rubble', color: '#9ca3af', glyph: 'ruins' },
  // ─── Nether Structures ───
  { id: 'fortress', dims: ['nether'], tier: 'major', labelKo: '네더 요새', labelEn: 'Nether Fortress', color: '#ef4444', glyph: 'fortress' },
  { id: 'bastion', dims: ['nether'], tier: 'major', labelKo: '보루 잔해', labelEn: 'Bastion Remnant', color: '#f3c719', glyph: 'bastion' },
  { id: 'nether_fossil', dims: ['nether'], tier: 'minor', labelKo: '네더 화석', labelEn: 'Nether Fossil', color: '#e2e8f0', glyph: 'fossil' },
  // ─── End Structures ───
  { id: 'end_city', dims: ['the_end'], tier: 'major', labelKo: '엔드 시티', labelEn: 'End City', color: '#e879f9', glyph: 'end_city' },
  // ─── Lightweight Worldgen Features (Y-aware) ───
  { id: 'spawner', dims: ['overworld', 'nether', 'the_end'], tier: 'minor', labelKo: '몬스터 스포너', labelEn: 'Monster Spawner', color: '#f43f5e', glyph: 'spawner' },
  { id: 'amethyst_geode', dims: ['overworld'], tier: 'minor', labelKo: '자수정 정동', labelEn: 'Amethyst Geode', color: '#c084fc', glyph: 'amethyst_geode' },
]);

const STRUCTURE_TYPE_BY_ID = new Map(MAP_STRUCTURE_TYPES.map((item) => [item.id, item]));

export function canonicalizeStructureType(rawType) {
  if (typeof rawType !== 'string') return 'other';
  const cleaned = rawType.trim().toLowerCase();
  if (!cleaned) return 'other';
  if (STRUCTURE_TYPE_BY_ID.has(cleaned)) return cleaned;
  if (cleaned.startsWith('abandoned_camp')) return 'abandoned_camp';
  if (cleaned.startsWith('village')) return 'village';
  if (cleaned.startsWith('mineshaft')) return 'mineshaft';
  if (cleaned.startsWith('ruined_portal')) return 'ruined_portal';
  if (cleaned.startsWith('shipwreck')) return 'shipwreck';
  if (cleaned.startsWith('ocean_ruin')) return 'ocean_ruin';
  if (cleaned.startsWith('fortified_')) return 'fortified_village';
  if (cleaned.startsWith('mage_')) return 'mage_tower';
  return cleaned;
}

export function getStructureTypeMeta(typeId) {
  const canonical = canonicalizeStructureType(typeId);
  const found = STRUCTURE_TYPE_BY_ID.get(canonical);
  if (found) return found;
  const fallbackName = canonical.replace(/_/g, ' ');
  return {
    id: canonical,
    dims: ['overworld', 'nether', 'the_end'],
    tier: 'minor',
    labelKo: fallbackName,
    labelEn: fallbackName,
    color: '#18c4c3',
    glyph: 'generic',
  };
}

const VARIANT_LABELS_KO = {
  village_plains: '평원',
  village_desert: '사막',
  village_savanna: '사바나',
  village_snowy: '설원',
  village_taiga: '타이가',
  mineshaft_mesa: '악지',
  ocean_ruin_cold: '차가운 바다',
  ocean_ruin_warm: '따뜻한 바다',
  shipwreck_beached: '해변',
  ruined_portal_desert: '사막',
  ruined_portal_jungle: '정글',
  ruined_portal_mountain: '산악',
  ruined_portal_nether: '네더',
  ruined_portal_ocean: '해저',
  ruined_portal_swamp: '늪지',
  'underground/old_refinery': '구 정유소',
  'underground/mining_outpost': '채굴 전초기지',
  'underground/giant_bee_hive': '거대 벌집',
  'underground/frosted_dungeon': '서리 던전',
  'underground/oak_cabin': '참나무 오두막',
  'underground/sunken_tower': '가라앉은 탑',
  zombie: '좀비',
  skeleton: '스켈레톤',
  spider: '거미',
  cave_spider: '동굴 거미',
  blaze: '블레이즈',
  magma_cube: '마그마 큐브',
  silverfish: '좀벌레',
  stray: '스트레이',
  bogged: '보그드',
  husk: '허스크',
  breeze: '브리즈',
  pig: '돼지',
};

export function formatStructureVariant(rawId, language = 'ko') {
  if (typeof rawId !== 'string' || !rawId.includes(':')) return '';
  const [ns, path] = rawId.split(':', 2);
  if (!path) return '';
  if (language === 'ko' && VARIANT_LABELS_KO[path]) {
    return ns === 'terralith' ? `Terralith · ${VARIANT_LABELS_KO[path]}` : VARIANT_LABELS_KO[path];
  }
  if (ns === 'minecraft' && STRUCTURE_TYPE_BY_ID.has(path)) {
    return '';
  }
  const clean = path.split('/').pop()?.replace(/_/g, ' ') ?? '';
  if (!clean) return '';
  return ns === 'terralith' ? `Terralith · ${clean}` : clean;
}

export function normalizeStructuresPayload(rawPayload) {
  const worlds = {
    overworld: [],
    nether: [],
    the_end: [],
  };
  const rawWorlds = rawPayload?.worlds && typeof rawPayload.worlds === 'object' ? rawPayload.worlds : {};

  for (const dim of MAP_DIMENSIONS) {
    const list = Array.isArray(rawWorlds[dim.worldKey]) ? rawWorlds[dim.worldKey] : [];
    const seen = new Set();
    const out = [];
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const x = Number(item.x);
      const z = Number(item.z);
      if (!Number.isFinite(x) || !Number.isFinite(z)) continue;
      const rx = Math.round(x);
      const rz = Math.round(z);
      const rawY = item.y;
      const ry =
        rawY !== undefined && rawY !== null && rawY !== '' && Number.isFinite(Number(rawY))
          ? Math.round(Number(rawY))
          : null;
      const rawId = typeof item.rawId === 'string' ? item.rawId.trim().slice(0, 120) : '';
      const type = canonicalizeStructureType(item.type || rawId);
      const dedupeKey = ry === null ? `${type}:${rx}:${rz}` : `${type}:${rx}:${ry}:${rz}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);
      out.push({
        id: ry === null ? `${dim.id}:${type}:${rx}:${rz}` : `${dim.id}:${type}:${rx}:${ry}:${rz}`,
        dimension: dim.id,
        type,
        rawId,
        x: rx,
        y: ry,
        z: rz,
      });
    }
    worlds[dim.id] = out;
  }

  return {
    version: Number(rawPayload?.version) || 1,
    generatedAt: typeof rawPayload?.generatedAt === 'string' ? rawPayload.generatedAt : null,
    worlds,
  };
}

export function distanceBlocks(ax, az, bx, bz) {
  return Math.round(Math.hypot(Number(ax) - Number(bx), Number(az) - Number(bz)));
}

/**
 * Overworld <-> Nether 1:8 portal coordinate conversion.
 * Returns null for The End (no 1:8 portal linkage).
 */
export function convertPortalCoords(dimension, x, z) {
  const dim = normalizeDimension(dimension);
  const nx = Number(x);
  const nz = Number(z);
  if (!Number.isFinite(nx) || !Number.isFinite(nz)) return null;
  if (dim === 'overworld') {
    return {
      targetDim: 'nether',
      x: Math.floor(nx / 8),
      z: Math.floor(nz / 8),
    };
  }
  if (dim === 'nether') {
    return {
      targetDim: 'overworld',
      x: Math.round(nx) * 8,
      z: Math.round(nz) * 8,
    };
  }
  return null;
}

export function formatRelativeSyncTime(isoString, language = 'ko', nowMs = Date.now()) {
  if (typeof isoString !== 'string' || !isoString.trim()) return '';
  const ts = Date.parse(isoString);
  if (!Number.isFinite(ts)) return '';
  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));
  if (diffSec < 60) {
    return language === 'ko' ? '방금 전' : 'Just now';
  }
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return language === 'ko' ? `${diffMin}분 전` : `${diffMin}m ago`;
  }
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return language === 'ko' ? `${diffHr}시간 전` : `${diffHr}h ago`;
  }
  try {
    return new Intl.DateTimeFormat(language === 'ko' ? 'ko-KR' : 'en-US', {
      timeZone: 'Asia/Seoul',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(ts));
  } catch {
    return isoString.slice(0, 16).replace('T', ' ');
  }
}

export function parseStoredMapPrefs(rawJson) {
  if (typeof rawJson !== 'string' || !rawJson.trim()) return null;
  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') return null;
    const out = {};
    if (typeof parsed.showChunkGrid === 'boolean') out.showChunkGrid = parsed.showChunkGrid;
    if (typeof parsed.showRegionGrid === 'boolean') out.showRegionGrid = parsed.showRegionGrid;
    if (typeof parsed.showSlimeChunks === 'boolean') out.showSlimeChunks = parsed.showSlimeChunks;
    if (typeof parsed.showStructures === 'boolean') out.showStructures = parsed.showStructures;
    if (Array.isArray(parsed.disabledStructTypes)) {
      out.disabledStructTypes = parsed.disabledStructTypes
        .filter((v) => typeof v === 'string' && v.trim().length > 0 && v.length <= 48)
        .slice(0, 80);
    }
    return out;
  } catch {
    return null;
  }
}

export function serializeMapPrefs(prefs) {
  return JSON.stringify({
    showChunkGrid: Boolean(prefs?.showChunkGrid),
    showRegionGrid: Boolean(prefs?.showRegionGrid),
    showSlimeChunks: Boolean(prefs?.showSlimeChunks),
    showStructures: Boolean(prefs?.showStructures),
    disabledStructTypes: Array.isArray(prefs?.disabledStructTypes)
      ? prefs.disabledStructTypes.filter((v) => typeof v === 'string').slice(0, 80)
      : [],
  });
}

const MAX_SLIME_GRID_SPAN = 16384;

function decodeBase64ToBytes(b64) {
  if (typeof b64 !== 'string' || !b64.trim()) return null;
  const cleaned = b64.trim();
  try {
    if (typeof globalThis.atob === 'function') {
      const bin = globalThis.atob(cleaned);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i += 1) {
        bytes[i] = bin.charCodeAt(i);
      }
      return bytes;
    }
    if (typeof Buffer !== 'undefined') {
      return new Uint8Array(Buffer.from(cleaned, 'base64'));
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Decodes `/tiles/slime-chunks.json` row-major LSB-first Base64 bitset.
 * Never touches or expects any world seed value.
 */
export function normalizeSlimeChunksPayload(rawPayload) {
  if (!rawPayload || typeof rawPayload !== 'object') return null;
  const minChunkX = Number(rawPayload.minChunkX);
  const maxChunkX = Number(rawPayload.maxChunkX);
  const minChunkZ = Number(rawPayload.minChunkZ);
  const maxChunkZ = Number(rawPayload.maxChunkZ);
  if (
    !Number.isInteger(minChunkX) ||
    !Number.isInteger(maxChunkX) ||
    !Number.isInteger(minChunkZ) ||
    !Number.isInteger(maxChunkZ) ||
    maxChunkX < minChunkX ||
    maxChunkZ < minChunkZ
  ) {
    return null;
  }

  const width = maxChunkX - minChunkX + 1;
  const height = maxChunkZ - minChunkZ + 1;
  if (width > MAX_SLIME_GRID_SPAN || height > MAX_SLIME_GRID_SPAN) {
    return null;
  }

  const bytes = decodeBase64ToBytes(rawPayload.bits);
  const requiredBytes = Math.ceil((width * height) / 8);
  if (!bytes || bytes.length < requiredBytes) {
    return null;
  }

  const rawCount = Number(rawPayload.slimeCount);
  const slimeCount = Number.isInteger(rawCount) && rawCount >= 0 ? rawCount : 0;

  return {
    version: Number(rawPayload.version) || 1,
    generatedAt: typeof rawPayload.generatedAt === 'string' ? rawPayload.generatedAt : null,
    minChunkX,
    maxChunkX,
    minChunkZ,
    maxChunkZ,
    width,
    height,
    slimeCount,
    bytes,
  };
}

export function isSlimeChunk(slimeData, cx, cz) {
  if (!slimeData || !slimeData.bytes) return false;
  if (
    cx < slimeData.minChunkX ||
    cx > slimeData.maxChunkX ||
    cz < slimeData.minChunkZ ||
    cz > slimeData.maxChunkZ
  ) {
    return false;
  }
  const idx = (cz - slimeData.minChunkZ) * slimeData.width + (cx - slimeData.minChunkX);
  return (slimeData.bytes[idx >> 3] & (1 << (idx & 7))) !== 0;
}

export const DEFAULT_WORLD_ZOOM = Object.freeze({ def: 2, max: 3, extra: 2 });
export const DEFAULT_WORLD_SPAWN = Object.freeze({ x: 0, z: 0 });
export const SQUAREMAP_TILE_SIZE = 512;

const DIM_BY_ID = new Map(MAP_DIMENSIONS.map((item) => [item.id, item]));
const DIM_BY_WORLD_KEY = new Map(MAP_DIMENSIONS.map((item) => [item.worldKey, item]));
const VALID_CATEGORIES = new Set(MAP_MARKER_CATEGORIES.map((item) => item.id));
const TILE_COORD_RE = /^(-?\d{1,5})_(-?\d{1,5})\.png$/;
const ZOOM_SEGMENT_RE = /^[0-6]$/;
const WORLD_BORDER_LIMIT = 30000000;

export const MAP_PREVIEW = true;

export function normalizeDimension(raw) {
  if (typeof raw !== 'string') return 'overworld';
  const cleaned = raw.trim().toLowerCase();
  if (DIM_BY_ID.has(cleaned)) return cleaned;
  const byWorld = DIM_BY_WORLD_KEY.get(cleaned);
  return byWorld ? byWorld.id : 'overworld';
}

export function getDimensionMeta(dim) {
  return DIM_BY_ID.get(normalizeDimension(dim)) ?? MAP_DIMENSIONS[0];
}

export function getDimensionByWorldKey(worldKey) {
  if (typeof worldKey !== 'string') return null;
  return DIM_BY_WORLD_KEY.get(worldKey.trim().toLowerCase()) ?? null;
}

export function getMarkerCategoryMeta(category) {
  return MAP_MARKER_CATEGORIES.find((item) => item.id === category) ?? MAP_MARKER_CATEGORIES[0];
}

/**
 * Exact Squaremap 1.4.4 L.CRS.Simple projection math:
 * scale = 1 / 2^maxNativeZoom (default zoom.max = 3 -> scale = 0.125).
 * At zoom === maxNativeZoom, 1 block === 1 px and 512px tiles align 1:1 with r.x.z.mca regions.
 */
export function blockToLatLngCoords(x, z, maxNativeZoom = DEFAULT_WORLD_ZOOM.max) {
  const safeMax = Number.isFinite(maxNativeZoom) ? Math.max(0, Math.min(6, Math.round(maxNativeZoom))) : 3;
  const scale = 1 / Math.pow(2, safeMax);
  return {
    lat: -Number(z) * scale,
    lng: Number(x) * scale,
  };
}

export function latLngToBlockCoords(lat, lng, maxNativeZoom = DEFAULT_WORLD_ZOOM.max) {
  const safeMax = Number.isFinite(maxNativeZoom) ? Math.max(0, Math.min(6, Math.round(maxNativeZoom))) : 3;
  const scale = 1 / Math.pow(2, safeMax);
  return {
    x: Math.floor(Number(lng) / scale),
    z: Math.floor(-Number(lat) / scale),
  };
}

export function blockToChunk(x, z) {
  return {
    cx: Math.floor(Number(x) / 16),
    cz: Math.floor(Number(z) / 16),
  };
}

export function blockToRegion(x, z) {
  const rx = Math.floor(Number(x) / 512);
  const rz = Math.floor(Number(z) / 512);
  return {
    rx,
    rz,
    file: `r.${rx}.${rz}.mca`,
  };
}

/**
 * Floodgate Bedrock detection (verified against host config/floodgate/config.yml):
 * 1) UUID upper 64 bits all zero (0000000000000000...)
 * 2) Username starts with Floodgate prefix "."
 */
export function detectPlayerEdition(uuid, name) {
  const compactUuid = typeof uuid === 'string' ? uuid.replace(/-/g, '').trim().toLowerCase() : '';
  if (compactUuid.length === 32 && compactUuid.startsWith('0000000000000000')) {
    return 'bedrock';
  }
  if (typeof name === 'string' && name.trim().startsWith('.')) {
    return 'bedrock';
  }
  return 'java';
}

export function getJavaAvatarUrl(uuid) {
  const clean = typeof uuid === 'string' ? uuid.replace(/[^0-9a-fA-F-]/g, '') : '';
  if (!clean) return null;
  return `https://mc-heads.net/avatar/${clean}/32`;
}

export function normalizePlayerVisibility(raw) {
  if (typeof raw !== 'string') return 'public';
  return raw.trim().toLowerCase() === 'hidden' ? 'hidden' : 'public';
}

/**
 * Normalizes raw Squaremap `/tiles/players.json` payload for a single selected dimension,
 * filtering hidden/untracked entries and enforcing privacy mode (`public` | `hidden`).
 */
export function normalizeSquaremapPlayers(rawPayload, { dimension = 'overworld', visibility = 'public' } = {}) {
  const dimMeta = getDimensionMeta(dimension);
  const safeVis = normalizePlayerVisibility(visibility);
  const maxPlayers = Number.isInteger(rawPayload?.max) && rawPayload.max > 0 ? rawPayload.max : 20;
  const rawList = Array.isArray(rawPayload?.players) ? rawPayload.players : [];

  const dimensionCounts = {
    overworld: 0,
    nether: 0,
    the_end: 0,
  };

  let totalOnline = 0;
  const visiblePlayers = [];

  for (const entry of rawList) {
    if (!entry || typeof entry !== 'object') continue;
    const name = typeof entry.name === 'string' ? entry.name.trim().slice(0, 48) : '';
    const uuid = typeof entry.uuid === 'string' ? entry.uuid.trim().slice(0, 64) : '';
    const world = typeof entry.world === 'string' ? entry.world.trim().toLowerCase() : '';
    if (!name || !uuid) continue;

    totalOnline += 1;
    const entryDim = getDimensionByWorldKey(world);
    if (entryDim) {
      dimensionCounts[entryDim.id] += 1;
    }

    if (safeVis === 'hidden') continue;
    if (world !== dimMeta.worldKey) continue;

    const x = Number(entry.x);
    const z = Number(entry.z);
    if (!Number.isFinite(x) || !Number.isFinite(z)) continue;

    const y = Number.isFinite(Number(entry.y)) ? Math.round(Number(entry.y)) : 64;
    const yaw = Number.isFinite(Number(entry.yaw)) ? Number(entry.yaw) : 0;
    const displayName =
      typeof entry.display_name === 'string' && entry.display_name.trim()
        ? entry.display_name.trim().slice(0, 48)
        : name;
    const edition = detectPlayerEdition(uuid, name);

    visiblePlayers.push({
      name,
      displayName,
      uuid,
      edition,
      x: Math.round(x * 10) / 10,
      y,
      z: Math.round(z * 10) / 10,
      yaw: Math.round(yaw),
    });
  }

  visiblePlayers.sort((a, b) => a.displayName.localeCompare(b.displayName, 'ko'));

  return {
    maxPlayers,
    totalOnline,
    playerCount: dimensionCounts[dimMeta.id] ?? 0,
    dimensionCounts,
    visibility: safeVis,
    players: visiblePlayers,
  };
}

export function normalizeWorldSettings(rawSettings) {
  const rawSpawnX = Number(rawSettings?.spawn?.x);
  const rawSpawnZ = Number(rawSettings?.spawn?.z);
  const spawn = {
    x: Number.isFinite(rawSpawnX) ? Math.round(rawSpawnX) : DEFAULT_WORLD_SPAWN.x,
    z: Number.isFinite(rawSpawnZ) ? Math.round(rawSpawnZ) : DEFAULT_WORLD_SPAWN.z,
  };

  const max = Number.isInteger(rawSettings?.zoom?.max)
    ? Math.max(0, Math.min(6, rawSettings.zoom.max))
    : DEFAULT_WORLD_ZOOM.max;
  const def = Number.isInteger(rawSettings?.zoom?.def)
    ? Math.max(0, Math.min(max, rawSettings.zoom.def))
    : DEFAULT_WORLD_ZOOM.def;
  const extra = Number.isInteger(rawSettings?.zoom?.extra)
    ? Math.max(0, Math.min(4, rawSettings.zoom.extra))
    : DEFAULT_WORLD_ZOOM.extra;

  return {
    spawn,
    zoom: { def, max, extra },
  };
}

/**
 * Strict allowlist validator for `/api/map/tiles/[...path]`.
 * Never permits `/tiles/players.json`, path traversal, or arbitrary files.
 */
export function validateTileProxyPath(segments) {
  if (!Array.isArray(segments) || segments.length === 0 || segments.length > 3) {
    return null;
  }
  const clean = segments.map((part) => (typeof part === 'string' ? part.trim() : ''));
  if (clean.some((part) => !part || part.includes('..') || part.includes('/') || part.includes('\\'))) {
    return null;
  }

  if (clean.length === 1) {
    if (clean[0] === 'settings.json') return { path: 'settings.json', kind: 'settings' };
    if (clean[0] === 'structures.json') return { path: 'structures.json', kind: 'structures' };
    if (clean[0] === 'slime-chunks.json') return { path: 'slime-chunks.json', kind: 'slime' };
    return null;
  }

  const worldKey = clean[0];
  if (!DIM_BY_WORLD_KEY.has(worldKey)) return null;

  if (clean.length === 2) {
    if (clean[1] === 'settings.json') {
      return { path: `${worldKey}/settings.json`, kind: 'settings' };
    }
    if (clean[1] === 'changes.json') {
      return { path: `${worldKey}/changes.json`, kind: 'changes' };
    }
    return null;
  }

  const [world, zoomSeg, fileSeg] = clean;
  if (!ZOOM_SEGMENT_RE.test(zoomSeg)) return null;
  const match = TILE_COORD_RE.exec(fileSeg);
  if (!match) return null;
  const tx = Number(match[1]);
  const ty = Number(match[2]);
  if (Math.abs(tx) > 20000 || Math.abs(ty) > 20000) return null;

  return {
    path: `${world}/${zoomSeg}/${tx}_${ty}.png`,
    kind: 'tile',
  };
}

export function validateMapMarkerInput(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: '유효한 마커 입력 형식이 아닙니다.' };
  }

  const dimension = typeof raw.dimension === 'string' ? raw.dimension.trim().toLowerCase() : '';
  if (!DIM_BY_ID.has(dimension)) {
    return { ok: false, error: '차원은 overworld, nether, the_end 중 하나여야 합니다.' };
  }

  const category = typeof raw.category === 'string' ? raw.category.trim().toLowerCase() : '';
  if (!VALID_CATEGORIES.has(category)) {
    return { ok: false, error: '유효하지 않은 마커 카테고리입니다.' };
  }

  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  if (title.length < 1 || title.length > 60) {
    return { ok: false, error: '마커 제목은 1~60자 이내여야 합니다.' };
  }

  const description = raw.description == null ? '' : typeof raw.description === 'string' ? raw.description.trim() : null;
  if (description === null || description.length > 400) {
    return { ok: false, error: '설명은 400자 이내여야 합니다.' };
  }

  const builderName =
    raw.builderName == null ? '' : typeof raw.builderName === 'string' ? raw.builderName.trim() : null;
  if (builderName === null || builderName.length > 40) {
    return { ok: false, error: '제작자 이름은 40자 이내여야 합니다.' };
  }

  const x = Number(raw.x);
  const z = Number(raw.z);
  const y = raw.y == null || raw.y === '' ? 64 : Number(raw.y);
  if (
    !Number.isInteger(x) ||
    !Number.isInteger(z) ||
    !Number.isInteger(y) ||
    Math.abs(x) > WORLD_BORDER_LIMIT ||
    Math.abs(z) > WORLD_BORDER_LIMIT ||
    y < -64 ||
    y > 320
  ) {
    return { ok: false, error: '좌표(X, Y, Z)는 올바른 정수 범위여야 합니다.' };
  }

  const isPublic = raw.isPublic === undefined ? true : Boolean(raw.isPublic);

  return {
    ok: true,
    value: {
      dimension,
      category,
      title,
      description,
      builderName,
      x,
      y,
      z,
      isPublic,
    },
  };
}

export function formatMarkerRow(row) {
  return {
    id: row.id,
    dimension: normalizeDimension(row.dimension),
    category: VALID_CATEGORIES.has(row.category) ? row.category : 'landmark',
    title: String(row.title ?? ''),
    description: String(row.description ?? ''),
    builderName: String(row.builder_name ?? ''),
    x: Number(row.x) || 0,
    y: Number(row.y) || 64,
    z: Number(row.z) || 0,
    isPublic: row.is_public !== false,
    createdAt: row.created_at ?? null,
  };
}
