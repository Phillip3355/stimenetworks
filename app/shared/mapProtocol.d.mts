export type MapDimensionId = 'overworld' | 'nether' | 'the_end';
export type MapMarkerCategoryId = 'town' | 'build' | 'farm' | 'nether_hub' | 'landmark';
export type MapPlayerEdition = 'java' | 'bedrock';
export type MapPlayerVisibility = 'public' | 'hidden';

export interface MapDimensionMeta {
  readonly id: MapDimensionId;
  readonly worldKey: 'minecraft_overworld' | 'minecraft_the_nether' | 'minecraft_the_end';
  readonly labelKo: string;
  readonly labelEn: string;
  readonly subtitleKo: string;
  readonly subtitleEn: string;
  readonly accent: string;
}

export interface MapMarkerCategoryMeta {
  readonly id: MapMarkerCategoryId;
  readonly labelKo: string;
  readonly labelEn: string;
  readonly color: string;
}

export interface MapPlayer {
  name: string;
  displayName: string;
  uuid: string;
  edition: MapPlayerEdition;
  x: number;
  y: number;
  z: number;
  yaw: number;
}

export interface MapMarker {
  id: string;
  dimension: MapDimensionId;
  category: MapMarkerCategoryId;
  title: string;
  description: string;
  builderName: string;
  x: number;
  y: number;
  z: number;
  isPublic: boolean;
  createdAt: string | null;
}

export interface MapWorldZoom {
  def: number;
  max: number;
  extra: number;
}

export interface MapLivePayload {
  online: boolean;
  source: 'origin' | 'local' | 'offline' | 'preview';
  dimension: MapDimensionId;
  worldKey: string;
  visibility: MapPlayerVisibility;
  updatedAt: string;
  maxPlayers: number;
  serviceState?: string;
  totalOnline: number | null;
  playerCount: number | null;
  dimensionCounts: Partial<Record<MapDimensionId, number>>;
  spawn: { x: number; z: number };
  zoom: MapWorldZoom;
  players: MapPlayer[];
  markers: MapMarker[];
}

export interface MapStructureTypeMeta {
  readonly id: string;
  readonly dims: readonly MapDimensionId[];
  readonly tier: 'major' | 'minor';
  readonly labelKo: string;
  readonly labelEn: string;
  readonly color: string;
  readonly glyph: string;
}

export interface MapStructure {
  id: string;
  dimension: MapDimensionId;
  type: string;
  rawId: string;
  x: number;
  y: number | null;
  z: number;
}

export interface NormalizedStructuresPayload {
  version: number;
  generatedAt: string | null;
  worlds: Record<MapDimensionId, MapStructure[]>;
}

export interface NormalizedSlimeChunks {
  version: number;
  generatedAt: string | null;
  minChunkX: number;
  maxChunkX: number;
  minChunkZ: number;
  maxChunkZ: number;
  width: number;
  height: number;
  slimeCount: number;
  bytes: Uint8Array;
}

export interface PortalLinkCoords {
  targetDim: 'overworld' | 'nether';
  x: number;
  z: number;
}

export interface StoredMapPrefs {
  showChunkGrid?: boolean;
  showRegionGrid?: boolean;
  showSlimeChunks?: boolean;
  showStructures?: boolean;
  showWaypoints?: boolean;
  disabledStructTypes?: string[];
}

export const MAP_DIMENSIONS: readonly MapDimensionMeta[];
export const MAP_MARKER_CATEGORIES: readonly MapMarkerCategoryMeta[];
export const MAP_STRUCTURE_TYPES: readonly MapStructureTypeMeta[];
export const DEFAULT_WORLD_ZOOM: Readonly<MapWorldZoom>;
export const DEFAULT_WORLD_SPAWN: Readonly<{ x: number; z: number }>;
export const SQUAREMAP_TILE_SIZE: number;

export const MAP_PREVIEW: boolean;
export function normalizeDimension(raw: unknown): MapDimensionId;
export function getDimensionMeta(dim: unknown): MapDimensionMeta;
export function getDimensionByWorldKey(worldKey: unknown): MapDimensionMeta | null;
export function getMarkerCategoryMeta(category: unknown): MapMarkerCategoryMeta;
export function blockToLatLngCoords(x: number, z: number, maxNativeZoom?: number): { lat: number; lng: number };
export function latLngToBlockCoords(lat: number, lng: number, maxNativeZoom?: number): { x: number; z: number };
export function blockToChunk(x: number, z: number): { cx: number; cz: number };
export function blockToRegion(x: number, z: number): { rx: number; rz: number; file: string };
export function detectPlayerEdition(uuid: unknown, name: unknown): MapPlayerEdition;
export function getJavaAvatarUrl(uuid: unknown): string | null;
export function normalizePlayerVisibility(raw: unknown): MapPlayerVisibility;
export function normalizeSquaremapPlayers(
  rawPayload: unknown,
  options?: { dimension?: string; visibility?: string },
): {
  maxPlayers: number;
  totalOnline: number;
  playerCount: number;
  dimensionCounts: Record<MapDimensionId, number>;
  visibility: MapPlayerVisibility;
  players: MapPlayer[];
};
export function normalizeWorldSettings(rawSettings: unknown): {
  spawn: { x: number; z: number };
  zoom: MapWorldZoom;
};
export function validateTileProxyPath(
  segments: unknown,
): { path: string; kind: 'settings' | 'changes' | 'tile' | 'structures' | 'slime' } | null;
export function canonicalizeStructureType(rawType: unknown): string;
export function getStructureTypeMeta(typeId: unknown): MapStructureTypeMeta;
export function formatStructureVariant(rawId: unknown, language?: 'ko' | 'en'): string;
export function normalizeStructuresPayload(rawPayload: unknown): NormalizedStructuresPayload;
export function distanceBlocks(ax: number, az: number, bx: number, bz: number): number;
export function convertPortalCoords(dimension: unknown, x: number, z: number): PortalLinkCoords | null;
export function formatRelativeSyncTime(isoString: unknown, language?: 'ko' | 'en', nowMs?: number): string;
export function parseStoredMapPrefs(rawJson: unknown): StoredMapPrefs | null;
export function serializeMapPrefs(prefs: StoredMapPrefs): string;
export function normalizeSlimeChunksPayload(rawPayload: unknown): NormalizedSlimeChunks | null;
export function isSlimeChunk(slimeData: NormalizedSlimeChunks | null | undefined, cx: number, cz: number): boolean;
export function validateMapMarkerInput(
  raw: unknown,
):
  | {
      ok: true;
      value: {
        dimension: MapDimensionId;
        category: MapMarkerCategoryId;
        title: string;
        description: string;
        builderName: string;
        x: number;
        y: number;
        z: number;
        isPublic: boolean;
      };
    }
  | { ok: false; error: string };
export function formatMarkerRow(row: Record<string, unknown>): MapMarker;
