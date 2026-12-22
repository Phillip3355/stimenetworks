'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { useLanguage } from '../components/LanguageProvider';
import { useAuthSession } from '../client/useAuthSession';
import { supabase } from '../client/supabase';
import {
  DEFAULT_WORLD_SPAWN,
  DEFAULT_WORLD_ZOOM,
  MAP_DIMENSIONS, MAP_PREVIEW,
  MAP_MARKER_CATEGORIES,
  MAP_STRUCTURE_TYPES,
  SQUAREMAP_TILE_SIZE,
  blockToChunk,
  blockToLatLngCoords,
  blockToRegion,
  convertPortalCoords,
  distanceBlocks,
  formatRelativeSyncTime,
  formatStructureVariant,
  getDimensionMeta,
  getJavaAvatarUrl,
  getMarkerCategoryMeta,
  getStructureTypeMeta,
  isSlimeChunk,
  latLngToBlockCoords,
  normalizeDimension,
  normalizeSlimeChunksPayload,
  normalizeStructuresPayload,
  parseStoredMapPrefs,
  serializeMapPrefs,
  type MapDimensionId,
  type MapLivePayload,
  type MapMarker,
  type MapMarkerCategoryId,
  type MapPlayer,
  type MapStructure,
  type MapWorldZoom,
  type NormalizedSlimeChunks,
  type NormalizedStructuresPayload,
} from '../shared/mapProtocol.mjs';
import { getStructureGlyphSvg } from './structureIcons';
import styles from '../styles/map.module.css';

const TRANSPARENT_TILE_URI =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const POLL_INTERVAL_MS = 4500;
const LERP_DURATION_MS = 950;
const MAP_PREFS_STORAGE_KEY = 'stimemc-map-prefs-v1';

function readStoredMapPrefs() {
  if (typeof window === 'undefined') return null;
  try {
    return parseStoredMapPrefs(window.localStorage.getItem(MAP_PREFS_STORAGE_KEY));
  } catch {
    return null;
  }
}

type SheetState = 'collapsed' | 'half' | 'expanded';
type SidebarTab = 'structures' | 'players' | 'markers';

interface PlayerAnimTrack {
  marker: L.Marker;
  fromX: number;
  fromZ: number;
  toX: number;
  toZ: number;
  startMs: number;
  edition: 'java' | 'bedrock';
  displayName: string;
  yaw: number;
  followed: boolean;
}

interface ClickedPoint {
  x: number;
  z: number;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveTileBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_MAP_TILE_ORIGIN?.trim();
  if (configured) {
    return `${configured.replace(/\/+$/, '')}/tiles`;
  }
  return '/api/map/tiles';
}

function createPlayerDivIcon(player: MapPlayer, isFollowed: boolean): L.DivIcon {
  const safeName = escapeHtml(player.displayName);
  const avatarUrl = player.edition === 'java' ? getJavaAvatarUrl(player.uuid) : null;
  const yawDeg = Number.isFinite(player.yaw) ? (player.yaw + 180) % 360 : 0;

  const avatarHtml =
    player.edition === 'bedrock'
      ? `<span>BE</span>`
      : `<img src="${escapeHtml(avatarUrl ?? '')}" alt="" width="28" height="28" loading="lazy" />`;

  const beBadge = player.edition === 'bedrock' ? `<span class="stime-player-be">BE</span>` : '';

  return L.divIcon({
    className: 'stime-player-icon',
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    html: `
      <div class="stime-player-pin">
        <span class="stime-player-arrow" style="transform: translateX(-50%) rotate(${yawDeg.toFixed(1)}deg);"></span>
        <div class="stime-player-avatar" data-edition="${player.edition}" data-followed="${isFollowed ? 'true' : 'false'}">
          ${avatarHtml}
        </div>
        <span class="stime-player-label">${beBadge}${safeName}</span>
      </div>
    `,
  });
}

function createMarkerDivIcon(marker: MapMarker): L.DivIcon {
  const cat = getMarkerCategoryMeta(marker.category);
  const safeTitle = escapeHtml(marker.title);
  return L.divIcon({
    className: 'stime-marker-icon',
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    html: `
      <div class="stime-marker-pin">
        <span class="stime-marker-tag" style="border-color: ${cat.color}66;">${safeTitle}</span>
        <span class="stime-marker-dot" style="background: ${cat.color};"></span>
      </div>
    `,
  });
}

function createSpawnDivIcon(spawn: { x: number; z: number }): L.DivIcon {
  return L.divIcon({
    className: 'stime-marker-icon',
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    html: `<div class="stime-spawn-pin">SPAWN · ${spawn.x}, ${spawn.z}</div>`,
  });
}

function createClickPinIcon(): L.DivIcon {
  return L.divIcon({
    className: 'stime-marker-icon',
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    html: `<div class="stime-click-pin"></div>`,
  });
}

function createStructureDivIcon(
  structure: MapStructure,
  language: 'ko' | 'en',
  selected: boolean,
): L.DivIcon {
  const meta = getStructureTypeMeta(structure.type);
  const svg = getStructureGlyphSvg(meta.glyph);
  const variant = formatStructureVariant(structure.rawId, language);
  const baseLabel = language === 'ko' ? meta.labelKo : meta.labelEn;
  const fullLabel =
    structure.type === 'spawner' && variant
      ? language === 'ko'
        ? `${variant} 스포너`
        : `${variant} Spawner`
      : baseLabel;
  const coordsLabel =
    structure.y !== null
      ? `${structure.x}, Y ${structure.y}, ${structure.z}`
      : `${structure.x}, ${structure.z}`;
  return L.divIcon({
    className: 'stime-struct-icon',
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    html: `
      <div class="stime-struct-pin" data-tier="${meta.tier}" data-selected="${selected ? 'true' : 'false'}" style="--struct-color:${meta.color};">
        ${svg}
        <span class="stime-struct-tip">${escapeHtml(fullLabel)} (${coordsLabel})</span>
      </div>
    `,
  });
}

/**
 * Custom Chunkbase-style Canvas GridLayer:
 * - Overworld Slime Chunks overlay (from /tiles/slime-chunks.json bitset)
 * - 16x16 chunk lines (zoom >= 2)
 * - 512x512 region boundaries + r.x.z monospace labels (zoom >= 1)
 * - X=0 / Z=0 world axes
 */
function createChunkbaseGridLayer(options: {
  maxNativeZoom: number;
  showChunks: boolean;
  showRegions: boolean;
  showSlimeChunks: boolean;
  slimeData: NormalizedSlimeChunks | null;
}): L.GridLayer {
  const GridClass = L.GridLayer.extend({
    createTile(coords: L.Coords) {
      const tile = document.createElement('canvas');
      tile.width = SQUAREMAP_TILE_SIZE;
      tile.height = SQUAREMAP_TILE_SIZE;
      const ctx = tile.getContext('2d');
      if (!ctx) return tile;

      const blocksPerTile = SQUAREMAP_TILE_SIZE * Math.pow(2, options.maxNativeZoom - coords.z);
      const minBlockX = coords.x * blocksPerTile;
      const minBlockZ = coords.y * blocksPerTile;
      const maxBlockX = minBlockX + blocksPerTile;
      const maxBlockZ = minBlockZ + blocksPerTile;
      const pxPerBlock = SQUAREMAP_TILE_SIZE / blocksPerTile;

      // 0. Chunkbase-style Slime Chunk green tiles (drawn underneath grid lines)
      if (options.showSlimeChunks && options.slimeData) {
        const slime = options.slimeData;
        const cxStart = Math.max(slime.minChunkX, Math.floor(minBlockX / 16));
        const cxEnd = Math.min(slime.maxChunkX, Math.floor((maxBlockX - 1) / 16));
        const czStart = Math.max(slime.minChunkZ, Math.floor(minBlockZ / 16));
        const czEnd = Math.min(slime.maxChunkZ, Math.floor((maxBlockZ - 1) / 16));
        const chunkPx = 16 * pxPerBlock;

        if (cxStart <= cxEnd && czStart <= czEnd) {
          ctx.fillStyle = 'rgba(74, 222, 128, 0.34)';
          ctx.strokeStyle = 'rgba(74, 222, 128, 0.72)';
          ctx.lineWidth = 1;
          for (let cz = czStart; cz <= czEnd; cz += 1) {
            const y0 = (cz * 16 - minBlockZ) * pxPerBlock;
            const y1 = ((cz + 1) * 16 - minBlockZ) * pxPerBlock;
            const py = Math.floor(y0);
            const ph = Math.max(1, Math.ceil(y1) - py);
            for (let cx = cxStart; cx <= cxEnd; cx += 1) {
              if (!isSlimeChunk(slime, cx, cz)) continue;
              const x0 = (cx * 16 - minBlockX) * pxPerBlock;
              const x1 = ((cx + 1) * 16 - minBlockX) * pxPerBlock;
              const px = Math.floor(x0);
              const pw = Math.max(1, Math.ceil(x1) - px);
              ctx.fillRect(px, py, pw, ph);
              if (chunkPx >= 8) {
                ctx.strokeRect(px + 0.5, py + 0.5, Math.max(1, pw - 1), Math.max(1, ph - 1));
              }
            }
          }
        }
      }

      // 1. 16x16 Chunk grid (shown cleanly from zoom >= 2)
      if (options.showChunks && coords.z >= 2) {
        const chunkPx = 16 * pxPerBlock;
        if (chunkPx >= 6) {
          ctx.strokeStyle = coords.z >= 3 ? 'rgba(24, 196, 195, 0.24)' : 'rgba(24, 196, 195, 0.14)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          const firstChunkX = Math.ceil(minBlockX / 16) * 16;
          for (let bx = firstChunkX; bx < maxBlockX; bx += 16) {
            if (bx % 512 === 0 && options.showRegions) continue;
            const px = Math.round((bx - minBlockX) * pxPerBlock) + 0.5;
            ctx.moveTo(px, 0);
            ctx.lineTo(px, SQUAREMAP_TILE_SIZE);
          }
          const firstChunkZ = Math.ceil(minBlockZ / 16) * 16;
          for (let bz = firstChunkZ; bz < maxBlockZ; bz += 16) {
            if (bz % 512 === 0 && options.showRegions) continue;
            const py = Math.round((bz - minBlockZ) * pxPerBlock) + 0.5;
            ctx.moveTo(0, py);
            ctx.lineTo(SQUAREMAP_TILE_SIZE, py);
          }
          ctx.stroke();
        }
      }

      // 2. 512x512 Region boundaries & r.x.z labels
      if (options.showRegions) {
        ctx.strokeStyle = 'rgba(240, 120, 61, 0.55)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        const firstRegX = Math.ceil(minBlockX / 512) * 512;
        for (let bx = firstRegX; bx < maxBlockX; bx += 512) {
          const px = Math.round((bx - minBlockX) * pxPerBlock) + 0.5;
          ctx.moveTo(px, 0);
          ctx.lineTo(px, SQUAREMAP_TILE_SIZE);
        }
        const firstRegZ = Math.ceil(minBlockZ / 512) * 512;
        for (let bz = firstRegZ; bz < maxBlockZ; bz += 512) {
          const py = Math.round((bz - minBlockZ) * pxPerBlock) + 0.5;
          ctx.moveTo(0, py);
          ctx.lineTo(SQUAREMAP_TILE_SIZE, py);
        }
        ctx.stroke();

        // Region coordinate badges (r.rx.rz)
        const regionPx = 512 * pxPerBlock;
        if (regionPx >= 110) {
          ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
          const rxStart = Math.floor(minBlockX / 512);
          const rxEnd = Math.floor((maxBlockX - 1) / 512);
          const rzStart = Math.floor(minBlockZ / 512);
          const rzEnd = Math.floor((maxBlockZ - 1) / 512);
          for (let rx = rxStart; rx <= rxEnd; rx += 1) {
            for (let rz = rzStart; rz <= rzEnd; rz += 1) {
              const lx = (rx * 512 - minBlockX) * pxPerBlock + 7;
              const ly = (rz * 512 - minBlockZ) * pxPerBlock + 16;
              if (lx > -40 && lx < SQUAREMAP_TILE_SIZE - 24 && ly > 10 && ly < SQUAREMAP_TILE_SIZE - 4) {
                const label = `r.${rx}.${rz}`;
                const metrics = ctx.measureText(label);
                ctx.fillStyle = 'rgba(4, 7, 10, 0.72)';
                ctx.fillRect(lx - 3, ly - 11, metrics.width + 6, 15);
                ctx.fillStyle = 'rgba(240, 120, 61, 0.92)';
                ctx.fillText(label, lx, ly);
              }
            }
          }
        }
      }

      // 3. Highlight World Origin Axes (X=0, Z=0) when either grid is active
      if (options.showChunks || options.showRegions) {
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.65)';
        ctx.lineWidth = 1.5;
        if (minBlockX <= 0 && maxBlockX > 0) {
          const px0 = Math.round((0 - minBlockX) * pxPerBlock) + 0.5;
          ctx.beginPath();
          ctx.moveTo(px0, 0);
          ctx.lineTo(px0, SQUAREMAP_TILE_SIZE);
          ctx.stroke();
        }
        if (minBlockZ <= 0 && maxBlockZ > 0) {
          const py0 = Math.round((0 - minBlockZ) * pxPerBlock) + 0.5;
          ctx.beginPath();
          ctx.moveTo(0, py0);
          ctx.lineTo(SQUAREMAP_TILE_SIZE, py0);
          ctx.stroke();
        }
      }

      return tile;
    },
  });

  return new (GridClass as unknown as new (opts?: L.GridLayerOptions) => L.GridLayer)({
    tileSize: SQUAREMAP_TILE_SIZE,
    pane: 'overlayPane',
    zIndex: 250,
    noWrap: true,
  });
}

function parseInitialQuery(): {
  dim: MapDimensionId;
  x: number | null;
  z: number | null;
  zoom: number | null;
} {
  if (typeof window === 'undefined') {
    return { dim: 'overworld', x: null, z: null, zoom: null };
  }
  const params = new URLSearchParams(window.location.search);
  const dim = normalizeDimension(params.get('dim'));
  const rawX = params.get('x');
  const rawZ = params.get('z');
  const rawZoom = params.get('zoom');
  const x = rawX !== null && rawX !== '' && Number.isFinite(Number(rawX)) ? Math.round(Number(rawX)) : null;
  const z = rawZ !== null && rawZ !== '' && Number.isFinite(Number(rawZ)) ? Math.round(Number(rawZ)) : null;
  const zoom =
    rawZoom !== null && rawZoom !== '' && Number.isFinite(Number(rawZoom))
      ? Math.max(0, Math.min(6, Math.round(Number(rawZoom))))
      : null;
  return { dim, x, z, zoom };
}

export default function MapViewerClient() {
  const { language, t } = useLanguage();
  const { isAdmin } = useAuthSession();

  const initialQuery = useMemo(() => parseInitialQuery(), []);
  const initialPrefs = useMemo(() => readStoredMapPrefs(), []);
  const tileBaseUrl = useMemo(() => MAP_PREVIEW ? '/preview-263' : resolveTileBaseUrl(), []);

  const [dimension, setDimension] = useState<MapDimensionId>(MAP_PREVIEW ? 'overworld' : initialQuery.dim);
  const [liveData, setLiveData] = useState<MapLivePayload | null>(null);
  const [markers, setMarkers] = useState<MapMarker[]>([]);
  const [markersSchemaReady, setMarkersSchemaReady] = useState(true);
  const [worldZoom, setWorldZoom] = useState<MapWorldZoom>({ ...DEFAULT_WORLD_ZOOM });
  const [worldSpawn, setWorldSpawn] = useState<{ x: number; z: number }>({ ...DEFAULT_WORLD_SPAWN });

  const [showChunkGrid, setShowChunkGrid] = useState(() => initialPrefs?.showChunkGrid ?? true);
  const [showRegionGrid, setShowRegionGrid] = useState(() => initialPrefs?.showRegionGrid ?? true);
  const [showSlimeChunks, setShowSlimeChunks] = useState(() => initialPrefs?.showSlimeChunks ?? false);
  const [showStructures, setShowStructures] = useState(() => initialPrefs?.showStructures ?? true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sheetState, setSheetState] = useState<SheetState>('collapsed');
  const [activeTab, setActiveTab] = useState<SidebarTab>('structures');

  const [structuresData, setStructuresData] = useState<NormalizedStructuresPayload | null>(null);
  const [slimeData, setSlimeData] = useState<NormalizedSlimeChunks | null>(null);
  const [refreshingFeatures, setRefreshingFeatures] = useState(false);
  const [disabledStructTypes, setDisabledStructTypes] = useState<Set<string>>(
    () => new Set(initialPrefs?.disabledStructTypes ?? []),
  );
  const [showEmptyStructTypes, setShowEmptyStructTypes] = useState(false);
  const [structureSearch, setStructureSearch] = useState('');
  const [selectedStructure, setSelectedStructure] = useState<MapStructure | null>(null);
  const [viewportTick, setViewportTick] = useState(0);
  const [mapCenterBlock, setMapCenterBlock] = useState<{ x: number; z: number }>({
    x: initialQuery.x ?? DEFAULT_WORLD_SPAWN.x,
    z: initialQuery.z ?? DEFAULT_WORLD_SPAWN.z,
  });

  const [cursorCoords, setCursorCoords] = useState<{ x: number; z: number }>({
    x: initialQuery.x ?? 0,
    z: initialQuery.z ?? 0,
  });
  const [jumpX, setJumpX] = useState(initialQuery.x !== null ? String(initialQuery.x) : '');
  const [jumpZ, setJumpZ] = useState(initialQuery.z !== null ? String(initialQuery.z) : '');

  const [clickedPin, setClickedPin] = useState<ClickedPoint | null>(null);
  const [selectedMarker, setSelectedMarker] = useState<MapMarker | null>(null);
  const [followUuid, setFollowUuid] = useState<string | null>(null);

  const [playerSearch, setPlayerSearch] = useState('');
  const [markerSearch, setMarkerSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | MapMarkerCategoryId>('all');

  const [toast, setToast] = useState<{ message: string; manualValue?: string } | null>(null);

  // Admin marker composer state
  const [showAdminForm, setShowAdminForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<MapMarkerCategoryId>('town');
  const [newBuilder, setNewBuilder] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newX, setNewX] = useState('0');
  const [newY, setNewY] = useState('64');
  const [newZ, setNewZ] = useState('0');
  const [newPublic, setNewPublic] = useState(true);
  const [submittingMarker, setSubmittingMarker] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);

  // Imperative Leaflet refs
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const gridLayerRef = useRef<L.GridLayer | null>(null);
  const spawnMarkerRef = useRef<L.Marker | null>(null);
  const clickPinMarkerRef = useRef<L.Marker | null>(null);
  const structureLayerRef = useRef<L.LayerGroup | null>(null);
  const staticMarkersLayerRef = useRef<L.LayerGroup | null>(null);
  const playerLayerRef = useRef<L.LayerGroup | null>(null);
  const playerTracksRef = useRef<Map<string, PlayerAnimTrack>>(new Map());
  const worldZoomRef = useRef<MapWorldZoom>(worldZoom);
  const followUuidRef = useRef<string | null>(followUuid);
  const dimensionRef = useRef<MapDimensionId>(dimension);
  const didInitialCenterRef = useRef(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    worldZoomRef.current = worldZoom;
  }, [worldZoom]);

  useEffect(() => {
    followUuidRef.current = followUuid;
  }, [followUuid]);

  useEffect(() => {
    dimensionRef.current = dimension;
  }, [dimension]);

  const showToast = useCallback((message: string, manualValue?: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, manualValue });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, manualValue ? 7000 : 2800);
  }, []);

  const copyWithFallback = useCallback(
    async (text: string, successMessage: string) => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          showToast(successMessage);
          return;
        }
      } catch {
        // Fallback to manual copy input
      }
      showToast(t('아래 텍스트를 직접 복사해 주세요.', 'Copy the text below manually:'), text);
    },
    [showToast, t],
  );

  const flyToBlock = useCallback((x: number, z: number, targetZoom?: number) => {
    const map = mapRef.current;
    if (!map) return;
    const { lat, lng } = blockToLatLngCoords(x, z, worldZoomRef.current.max);
    const nextZoom =
      typeof targetZoom === 'number'
        ? targetZoom
        : Math.max(map.getZoom(), worldZoomRef.current.max);
    map.flyTo(L.latLng(lat, lng), nextZoom, { duration: 0.45 });
  }, []);

  // ─── 1. Initialize Leaflet Map once ───
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      crs: L.CRS.Simple,
      center: [0, 0],
      zoom: initialQuery.zoom ?? DEFAULT_WORLD_ZOOM.def,
      minZoom: 0,
      maxZoom: DEFAULT_WORLD_ZOOM.max + DEFAULT_WORLD_ZOOM.extra,
      zoomControl: false,
      attributionControl: true,
      preferCanvas: true,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);
    map.attributionControl.setPrefix('StimeMC · Squaremap');

    const structuresLayer = L.layerGroup().addTo(map);
    const staticLayer = L.layerGroup().addTo(map);
    const playersLayer = L.layerGroup().addTo(map);

    mapRef.current = map;
    structureLayerRef.current = structuresLayer;
    staticMarkersLayerRef.current = staticLayer;
    playerLayerRef.current = playersLayer;

    // Initial deep-link coordinate positioning if query params were supplied
    if (initialQuery.x !== null && initialQuery.z !== null) {
      const { lat, lng } = blockToLatLngCoords(initialQuery.x, initialQuery.z, DEFAULT_WORLD_ZOOM.max);
      map.setView(L.latLng(lat, lng), initialQuery.zoom ?? DEFAULT_WORLD_ZOOM.def, { animate: false });
      didInitialCenterRef.current = true;
    }

    const updateUrlSync = () => {
      const center = map.getCenter();
      const blk = latLngToBlockCoords(center.lat, center.lng, worldZoomRef.current.max);
      setMapCenterBlock(blk);
      setViewportTick((v) => v + 1);
      const url = new URL(window.location.href);
      url.searchParams.set('dim', dimensionRef.current);
      url.searchParams.set('x', String(blk.x));
      url.searchParams.set('z', String(blk.z));
      url.searchParams.set('zoom', String(Math.round(map.getZoom())));
      window.history.replaceState(null, '', url.pathname + url.search);
    };

    const onMouseMove = (event: L.LeafletMouseEvent) => {
      const blk = latLngToBlockCoords(event.latlng.lat, event.latlng.lng, worldZoomRef.current.max);
      setCursorCoords(blk);
    };

    const onMove = () => {
      // Mobile/touch devices track the center crosshair live
      if (window.matchMedia('(max-width: 959px)').matches) {
        const center = map.getCenter();
        setCursorCoords(latLngToBlockCoords(center.lat, center.lng, worldZoomRef.current.max));
      }
    };

    const onMoveEnd = () => {
      onMove();
      updateUrlSync();
    };

    const onDragStart = () => {
      if (followUuidRef.current) {
        setFollowUuid(null);
      }
    };

    const onClick = (event: L.LeafletMouseEvent) => {
      const blk = latLngToBlockCoords(event.latlng.lat, event.latlng.lng, worldZoomRef.current.max);
      setSelectedMarker(null);
      setSelectedStructure(null);
      setClickedPin(blk);
      setNewX(String(blk.x));
      setNewZ(String(blk.z));
    };

    map.on('mousemove', onMouseMove);
    map.on('move', onMove);
    map.on('moveend', onMoveEnd);
    map.on('dragstart', onDragStart);
    map.on('click', onClick);

    const tracks = playerTracksRef.current;

    return () => {
      map.off('mousemove', onMouseMove);
      map.off('move', onMove);
      map.off('moveend', onMoveEnd);
      map.off('dragstart', onDragStart);
      map.off('click', onClick);
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      gridLayerRef.current = null;
      spawnMarkerRef.current = null;
      clickPinMarkerRef.current = null;
      structureLayerRef.current = null;
      staticMarkersLayerRef.current = null;
      playerLayerRef.current = null;
      tracks.clear();
    };
  }, [initialQuery.x, initialQuery.z, initialQuery.zoom]);

  // Trigger Leaflet resize cleanly when desktop sidebar toggles
  useEffect(() => {
    const timer = setTimeout(() => {
      mapRef.current?.invalidateSize();
    }, 60);
    return () => clearTimeout(timer);
  }, [sidebarOpen]);

  // ─── 2. Mount / Swap Tile Layer per Dimension & Zoom Config ───
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const dimMeta = getDimensionMeta(dimension);
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }

    const maxZoomTotal = worldZoom.max + worldZoom.extra;
    map.setMaxZoom(maxZoomTotal);

    const tileUrl = `${tileBaseUrl}/${dimMeta.worldKey}/{z}/{x}_{y}.png`;
    const layer = L.tileLayer(tileUrl, {
      tileSize: SQUAREMAP_TILE_SIZE,
      minZoom: 0,
      minNativeZoom: 0,
      maxNativeZoom: worldZoom.max,
      maxZoom: maxZoomTotal,
      noWrap: true,
      errorTileUrl: TRANSPARENT_TILE_URI,
    });
    if (MAP_PREVIEW) {
      const source = layer.getTileUrl.bind(layer);
      layer.getTileUrl = (coords) =>
        [-1, 0].includes(coords.x) && [-1, 0].includes(coords.y)
          ? source(coords) : TRANSPARENT_TILE_URI;
    }
    layer.addTo(map);
    tileLayerRef.current = layer;
  }, [dimension, tileBaseUrl, worldZoom.extra, worldZoom.max]);

  // ─── 3. Mount / Update Chunkbase Canvas Grid & Slime Chunk Layer ───
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (gridLayerRef.current) {
      map.removeLayer(gridLayerRef.current);
      gridLayerRef.current = null;
    }

    const activeSlime = dimension === 'overworld' && showSlimeChunks && slimeData !== null;
    if (!showChunkGrid && !showRegionGrid && !activeSlime) return;

    const grid = createChunkbaseGridLayer({
      maxNativeZoom: worldZoom.max,
      showChunks: showChunkGrid,
      showRegions: showRegionGrid,
      showSlimeChunks: activeSlime,
      slimeData: activeSlime ? slimeData : null,
    });
    grid.addTo(map);
    gridLayerRef.current = grid;
  }, [dimension, showChunkGrid, showRegionGrid, showSlimeChunks, slimeData, worldZoom.max]);

  // ─── 4. Spawn Marker & Clicked Pin Sync ───
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (spawnMarkerRef.current) {
      map.removeLayer(spawnMarkerRef.current);
      spawnMarkerRef.current = null;
    }
    const { lat, lng } = blockToLatLngCoords(worldSpawn.x, worldSpawn.z, worldZoom.max);
    spawnMarkerRef.current = L.marker(L.latLng(lat, lng), {
      icon: createSpawnDivIcon(worldSpawn),
      interactive: false,
      zIndexOffset: 100,
    }).addTo(map);
  }, [worldSpawn, worldZoom.max]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (clickPinMarkerRef.current) {
      map.removeLayer(clickPinMarkerRef.current);
      clickPinMarkerRef.current = null;
    }
    if (!clickedPin) return;
    const { lat, lng } = blockToLatLngCoords(clickedPin.x, clickedPin.z, worldZoom.max);
    clickPinMarkerRef.current = L.marker(L.latLng(lat, lng), {
      icon: createClickPinIcon(),
      interactive: false,
      zIndexOffset: 300,
    }).addTo(map);
  }, [clickedPin, worldZoom.max]);

  // ─── 5. Fetch Live Data & Poll (Visibility-Aware, 4.5s) ───
  const fetchLive = useCallback(
    async (dim: MapDimensionId, centerOnSpawnIfNeeded = false) => {
      try {
        const res = await fetch(`/api/map/live?dim=${encodeURIComponent(dim)}`, {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const payload = (await res.json()) as MapLivePayload;
        if (dimensionRef.current !== dim) return;

        setLiveData(payload);
        if (payload.zoom) setWorldZoom(payload.zoom);
        if (payload.spawn) setWorldSpawn(payload.spawn);

        if (!isAdmin && Array.isArray(payload.markers)) {
          setMarkers(payload.markers);
        }

        if (centerOnSpawnIfNeeded && !didInitialCenterRef.current && mapRef.current && payload.spawn) {
          const { lat, lng } = blockToLatLngCoords(payload.spawn.x, payload.spawn.z, payload.zoom.max);
          mapRef.current.setView(L.latLng(lat, lng), payload.zoom.def, { animate: false });
          setCursorCoords(payload.spawn);
          didInitialCenterRef.current = true;
        }
      } catch {
        setLiveData((prev) =>
          prev ? { ...prev, online: false, source: 'offline' } : null,
        );
      }
    },
    [isAdmin],
  );

  // Fetch admin-aware marker list (includes private markers when logged in as admin)
  const fetchMarkersList = useCallback(
    async (dim: MapDimensionId) => {
      try {
        const headers: Record<string, string> = {};
        if (isAdmin) {
          const { data } = await supabase.auth.getSession();
          const token = data.session?.access_token;
          if (token) headers.Authorization = `Bearer ${token}`;
        }
        const res = await fetch(`/api/map/markers?dim=${encodeURIComponent(dim)}`, {
          headers,
          cache: 'no-store',
        });
        if (!res.ok) return;
        const payload = (await res.json()) as {
          markers?: MapMarker[];
          schemaReady?: boolean;
        };
        if (dimensionRef.current !== dim) return;
        if (Array.isArray(payload.markers)) setMarkers(payload.markers);
        if (typeof payload.schemaReady === 'boolean') setMarkersSchemaReady(payload.schemaReady);
      } catch {
        // Keep current markers on transient failure
      }
    },
    [isAdmin],
  );

  useEffect(() => {
    void fetchLive(dimension, true);
    void fetchMarkersList(dimension);

    if (MAP_PREVIEW) return;
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        void fetchLive(dimension, false);
      }
    }, POLL_INTERVAL_MS);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void fetchLive(dimension, false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [dimension, fetchLive, fetchMarkersList]);

  // ─── 6. Render & Smoothly Lerp Live Players ───
  useEffect(() => {
    const layer = playerLayerRef.current;
    if (!layer) return;

    const players = liveData?.players ?? [];
    const tracks = playerTracksRef.current;
    const activeUuids = new Set<string>();
    const now = performance.now();

    for (const player of players) {
      activeUuids.add(player.uuid);
      const isFollowed = followUuid === player.uuid;
      const existing = tracks.get(player.uuid);

      if (!existing) {
        const { lat, lng } = blockToLatLngCoords(player.x, player.z, worldZoom.max);
        const marker = L.marker(L.latLng(lat, lng), {
          icon: createPlayerDivIcon(player, isFollowed),
          zIndexOffset: isFollowed ? 600 : 500,
        });
        marker.on('click', (event) => {
          L.DomEvent.stopPropagation(event);
          setFollowUuid((curr) => (curr === player.uuid ? null : player.uuid));
          flyToBlock(player.x, player.z);
        });
        marker.addTo(layer);
        tracks.set(player.uuid, {
          marker,
          fromX: player.x,
          fromZ: player.z,
          toX: player.x,
          toZ: player.z,
          startMs: now,
          edition: player.edition,
          displayName: player.displayName,
          yaw: player.yaw,
          followed: isFollowed,
        });
      } else {
        // Compute current interpolated position as new start point for silky smooth motion
        const progress = Math.min(1, (now - existing.startMs) / LERP_DURATION_MS);
        const currX = existing.fromX + (existing.toX - existing.fromX) * progress;
        const currZ = existing.fromZ + (existing.toZ - existing.fromZ) * progress;
        existing.fromX = currX;
        existing.fromZ = currZ;
        existing.toX = player.x;
        existing.toZ = player.z;
        existing.startMs = now;

        if (
          existing.yaw !== player.yaw ||
          existing.followed !== isFollowed ||
          existing.displayName !== player.displayName
        ) {
          existing.yaw = player.yaw;
          existing.followed = isFollowed;
          existing.displayName = player.displayName;
          existing.marker.setIcon(createPlayerDivIcon(player, isFollowed));
          existing.marker.setZIndexOffset(isFollowed ? 600 : 500);
        }
      }
    }

    for (const [uuid, track] of tracks.entries()) {
      if (!activeUuids.has(uuid)) {
        layer.removeLayer(track.marker);
        tracks.delete(uuid);
      }
    }

    if (followUuid && !activeUuids.has(followUuid)) {
      setFollowUuid(null);
    }
  }, [liveData?.players, followUuid, worldZoom.max, flyToBlock]);

  // Animation frame loop for smooth player Lerp + Follow tracking
  useEffect(() => {
    let rafId = 0;
    const tick = (now: number) => {
      const tracks = playerTracksRef.current;
      const maxZ = worldZoomRef.current.max;

      for (const [uuid, track] of tracks.entries()) {
        const elapsed = now - track.startMs;
        if (elapsed <= LERP_DURATION_MS + 32) {
          const tNorm = Math.max(0, Math.min(1, elapsed / LERP_DURATION_MS));
          const eased = tNorm * (2 - tNorm);
          const x = track.fromX + (track.toX - track.fromX) * eased;
          const z = track.fromZ + (track.toZ - track.fromZ) * eased;
          const { lat, lng } = blockToLatLngCoords(x, z, maxZ);
          track.marker.setLatLng(L.latLng(lat, lng));

          if (followUuidRef.current === uuid && mapRef.current) {
            mapRef.current.panTo(L.latLng(lat, lng), { animate: false });
          }
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // ─── 7. Render Showcase Markers (`public.map_markers`) ───
  const visibleMarkers = useMemo(() => {
    const q = markerSearch.trim().toLowerCase();
    return markers.filter((m) => {
      if (categoryFilter !== 'all' && m.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.builderName.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q)
      );
    });
  }, [markers, categoryFilter, markerSearch]);

  useEffect(() => {
    const layer = staticMarkersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    for (const m of visibleMarkers) {
      const { lat, lng } = blockToLatLngCoords(m.x, m.z, worldZoom.max);
      const leafletMarker = L.marker(L.latLng(lat, lng), {
        icon: createMarkerDivIcon(m),
        zIndexOffset: 380,
      });
      leafletMarker.on('click', (event) => {
        L.DomEvent.stopPropagation(event);
        setClickedPin(null);
        setSelectedStructure(null);
        setSelectedMarker(m);
        flyToBlock(m.x, m.z);
      });
      leafletMarker.addTo(layer);
    }
  }, [visibleMarkers, worldZoom.max, flyToBlock]);

  // ─── 7b. Persist Filter Preferences & Fetch World Structures / Slime Chunks ───
  useEffect(() => {
    try {
      window.localStorage.setItem(
        MAP_PREFS_STORAGE_KEY,
        serializeMapPrefs({
          showChunkGrid,
          showRegionGrid,
          showSlimeChunks,
          showStructures,
          disabledStructTypes: Array.from(disabledStructTypes),
        }),
      );
    } catch {
      // Ignore storage quota or private-browsing failures
    }
  }, [showChunkGrid, showRegionGrid, showSlimeChunks, showStructures, disabledStructTypes]);

  const loadWorldFeatures = useCallback(
    async (forceReload = false) => {
      if (forceReload) setRefreshingFeatures(true);
      try {
        const cacheMode: RequestCache = forceReload ? 'reload' : 'default';
        const [structRes, slimeRes] = await Promise.allSettled([
          fetch(`${tileBaseUrl}/structures.json`, { cache: cacheMode }).then((r) => (r.ok ? r.json() : null)),
          fetch(`${tileBaseUrl}/slime-chunks.json`, { cache: cacheMode }).then((r) => (r.ok ? r.json() : null)),
        ]);
        let updated = false;
        if (structRes.status === 'fulfilled' && structRes.value) {
          setStructuresData(normalizeStructuresPayload(structRes.value));
          updated = true;
        }
        if (slimeRes.status === 'fulfilled' && slimeRes.value) {
          const parsed = normalizeSlimeChunksPayload(slimeRes.value);
          if (parsed) {
            setSlimeData(parsed);
            updated = true;
          }
        }
        if (forceReload) {
          showToast(
            updated
              ? t('구조물·슬라임 데이터를 새로고침했습니다.', 'Refreshed structures & slime chunks.')
              : t('새로고침할 구조물 데이터가 아직 없습니다.', 'No structure data available yet.'),
          );
        }
      } finally {
        if (forceReload) setRefreshingFeatures(false);
      }
    },
    [tileBaseUrl, showToast, t],
  );

  useEffect(() => {
    void loadWorldFeatures(false);
  }, [loadWorldFeatures]);

  const dimStructures = useMemo(
    () => structuresData?.worlds?.[dimension] ?? [],
    [structuresData, dimension],
  );

  const structureCountsByType = useMemo(() => {
    const counts = new Map<string, number>();
    for (const st of dimStructures) {
      counts.set(st.type, (counts.get(st.type) ?? 0) + 1);
    }
    return counts;
  }, [dimStructures]);

  const availableStructureTypes = useMemo(() => {
    const knownForDim = MAP_STRUCTURE_TYPES.filter((meta) => meta.dims.includes(dimension));
    const knownSet = new Set(knownForDim.map((m) => m.id));
    const extraMetas = [];
    for (const typeId of structureCountsByType.keys()) {
      if (!knownSet.has(typeId)) {
        extraMetas.push(getStructureTypeMeta(typeId));
      }
    }
    const combined = [...knownForDim, ...extraMetas];
    return combined.sort((a, b) => {
      const ca = structureCountsByType.get(a.id) ?? 0;
      const cb = structureCountsByType.get(b.id) ?? 0;
      if ((ca > 0) !== (cb > 0)) return ca > 0 ? -1 : 1;
      if (a.tier !== b.tier) return a.tier === 'major' ? -1 : 1;
      return cb - ca;
    });
  }, [dimension, structureCountsByType]);

  const { discoveredStructureTypes, undiscoveredStructureTypes } = useMemo(() => {
    const discovered: typeof availableStructureTypes = [];
    const undiscovered: typeof availableStructureTypes = [];
    for (const meta of availableStructureTypes) {
      if ((structureCountsByType.get(meta.id) ?? 0) > 0) discovered.push(meta);
      else undiscovered.push(meta);
    }
    return { discoveredStructureTypes: discovered, undiscoveredStructureTypes: undiscovered };
  }, [availableStructureTypes, structureCountsByType]);

  const displayedStructureTypes = useMemo(() => {
    if (discoveredStructureTypes.length === 0 || showEmptyStructTypes) {
      return availableStructureTypes;
    }
    return discoveredStructureTypes;
  }, [availableStructureTypes, discoveredStructureTypes, showEmptyStructTypes]);

  const enabledStructures = useMemo(() => {
    if (!showStructures) return [];
    return dimStructures.filter((st) => !disabledStructTypes.has(st.type));
  }, [dimStructures, disabledStructTypes, showStructures]);

  // Nearest-first searchable list inside the Structures sidebar tab
  const nearestStructures = useMemo(() => {
    const refPoint = clickedPin ?? mapCenterBlock ?? worldSpawn;
    const q = structureSearch.trim().toLowerCase();
    return enabledStructures
      .filter((st) => {
        if (!q) return true;
        const meta = getStructureTypeMeta(st.type);
        const variant = formatStructureVariant(st.rawId, language).toLowerCase();
        return (
          meta.labelKo.toLowerCase().includes(q) ||
          meta.labelEn.toLowerCase().includes(q) ||
          st.rawId.toLowerCase().includes(q) ||
          variant.includes(q)
        );
      })
      .map((st) => ({
        structure: st,
        dist: distanceBlocks(st.x, st.z, refPoint.x, refPoint.z),
      }))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 120);
  }, [enabledStructures, structureSearch, clickedPin, mapCenterBlock, worldSpawn, language]);

  // Viewport-culled structure pin rendering (silky smooth even on 5,000+ structures)
  useEffect(() => {
    const map = mapRef.current;
    const layer = structureLayerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();

    if (!showStructures || enabledStructures.length === 0) return;

    const bounds = map.getBounds().pad(0.28);
    const zoom = map.getZoom();
    const inView: { st: MapStructure; lat: number; lng: number; major: boolean }[] = [];

    for (const st of enabledStructures) {
      const { lat, lng } = blockToLatLngCoords(st.x, st.z, worldZoom.max);
      if (bounds.contains(L.latLng(lat, lng))) {
        const meta = getStructureTypeMeta(st.type);
        inView.push({ st, lat, lng, major: meta.tier === 'major' });
      }
    }

    const cap = zoom <= 0 ? 180 : 450;
    const toDraw =
      inView.length <= cap
        ? inView
        : [
            ...inView.filter((entry) => entry.major),
            ...inView.filter((entry) => !entry.major),
          ].slice(0, cap);

    for (const { st, lat, lng, major } of toDraw) {
      const isSelected = selectedStructure?.id === st.id;
      const leafletMarker = L.marker(L.latLng(lat, lng), {
        icon: createStructureDivIcon(st, language, isSelected),
        zIndexOffset: isSelected ? 460 : major ? 310 : 270,
      });
      leafletMarker.on('click', (event) => {
        L.DomEvent.stopPropagation(event);
        setClickedPin(null);
        setSelectedMarker(null);
        setSelectedStructure(st);
        flyToBlock(st.x, st.z, Math.max(map.getZoom(), worldZoom.max));
      });
      leafletMarker.addTo(layer);
    }
  }, [
    enabledStructures,
    showStructures,
    worldZoom.max,
    language,
    selectedStructure,
    viewportTick,
    flyToBlock,
  ]);

  const toggleStructureType = (typeId: string) => {
    setShowStructures(true);
    setDisabledStructTypes((prev) => {
      const next = new Set(prev);
      if (next.has(typeId)) next.delete(typeId);
      else next.add(typeId);
      return next;
    });
  };

  const applyStructurePreset = (preset: 'all' | 'major' | 'none') => {
    if (preset === 'all') {
      setShowStructures(true);
      setDisabledStructTypes(new Set());
      return;
    }
    if (preset === 'none') {
      setDisabledStructTypes(new Set(availableStructureTypes.map((m) => m.id)));
      return;
    }
    setShowStructures(true);
    setDisabledStructTypes(
      new Set(availableStructureTypes.filter((m) => m.tier !== 'major').map((m) => m.id)),
    );
  };

  // ─── 8. Handlers ───
  const handleSwitchDimension = (nextDim: MapDimensionId) => {
    if (nextDim === dimension) return;
    setDimension(nextDim);
    setFollowUuid(null);
    setClickedPin(null);
    setSelectedMarker(null);
    setSelectedStructure(null);
    didInitialCenterRef.current = false;
  };

  const handlePortalJump = (targetDim: 'overworld' | 'nether', px: number, pz: number) => {
    didInitialCenterRef.current = true;
    setDimension(targetDim);
    setFollowUuid(null);
    setSelectedMarker(null);
    setSelectedStructure(null);
    setClickedPin({ x: px, z: pz });
    setCursorCoords({ x: px, z: pz });
    setJumpX(String(px));
    setJumpZ(String(pz));
    flyToBlock(px, pz, Math.max(mapRef.current?.getZoom() ?? worldZoom.max, worldZoom.max));
    const targetName = targetDim === 'nether' ? t('네더', 'Nether') : t('오버월드', 'Overworld');
    showToast(
      t(
        `${targetName} 1:8 포탈 좌표 (${px}, ${pz})로 이동했습니다.`,
        `Jumped to ${targetName} 1:8 portal (${px}, ${pz}).`,
      ),
    );
  };

  const handleJumpSubmit = (event: FormEvent) => {
    event.preventDefault();
    const x = Number(jumpX.trim());
    const z = Number(jumpZ.trim());
    if (!Number.isFinite(x) || !Number.isFinite(z)) {
      showToast(t('올바른 숫자 X, Z 좌표를 입력해 주세요.', 'Enter valid numeric X and Z coordinates.'));
      return;
    }
    const rx = Math.round(x);
    const rz = Math.round(z);
    setFollowUuid(null);
    setSelectedMarker(null);
    setSelectedStructure(null);
    setClickedPin({ x: rx, z: rz });
    setCursorCoords({ x: rx, z: rz });
    flyToBlock(rx, rz, Math.max(mapRef.current?.getZoom() ?? worldZoom.max, worldZoom.max));
  };

  const handleShareLink = () => {
    const target = clickedPin ?? selectedStructure ?? selectedMarker ?? cursorCoords;
    const zoom = Math.round(mapRef.current?.getZoom() ?? worldZoom.def);
    const url = new URL(window.location.href);
    url.pathname = '/map';
    url.searchParams.set('dim', dimension);
    url.searchParams.set('x', String(target.x));
    url.searchParams.set('z', String(target.z));
    url.searchParams.set('zoom', String(zoom));
    void copyWithFallback(url.toString(), t('맵 공유 링크를 복사했습니다.', 'Copied map share link.'));
  };

  const handleCreateMarker = async (event: FormEvent) => {
    event.preventDefault();
    setAdminError(null);
    setSubmittingMarker(true);
    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) {
        setAdminError(t('관리자 로그인 세션이 필요합니다.', 'Admin session required.'));
        return;
      }

      const res = await fetch('/api/map/markers', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          dimension,
          category: newCategory,
          title: newTitle,
          builderName: newBuilder,
          description: newDesc,
          x: Number(newX),
          y: Number(newY || 64),
          z: Number(newZ),
          isPublic: newPublic,
        }),
      });
      const payload = (await res.json()) as { marker?: MapMarker; error?: string };
      if (!res.ok || !payload.marker) {
        setAdminError(payload.error ?? t('마커 저장에 실패했습니다.', 'Failed to create marker.'));
        return;
      }

      setMarkers((prev) => [payload.marker!, ...prev]);
      setNewTitle('');
      setNewDesc('');
      setShowAdminForm(false);
      setSelectedMarker(payload.marker);
      flyToBlock(payload.marker.x, payload.marker.z);
      showToast(t('새 마커를 등록했습니다.', 'Marker created.'));
    } catch {
      setAdminError(t('네트워크 오류가 발생했습니다.', 'Network error while creating marker.'));
    } finally {
      setSubmittingMarker(false);
    }
  };

  const handleDeleteMarker = async (markerId: string) => {
    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) return;
      const res = await fetch(`/api/map/markers/${encodeURIComponent(markerId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        showToast(t('마커 삭제에 실패했습니다.', 'Failed to delete marker.'));
        return;
      }
      setMarkers((prev) => prev.filter((item) => item.id !== markerId));
      if (selectedMarker?.id === markerId) setSelectedMarker(null);
      showToast(t('마커를 삭제했습니다.', 'Marker deleted.'));
    } catch {
      showToast(t('마커 삭제 중 오류가 발생했습니다.', 'Error deleting marker.'));
    }
  };

  const filteredPlayers = useMemo(() => {
    const q = playerSearch.trim().toLowerCase();
    const list = liveData?.players ?? [];
    if (!q) return list;
    return list.filter(
      (p) => p.displayName.toLowerCase().includes(q) || p.name.toLowerCase().includes(q),
    );
  }, [liveData?.players, playerSearch]);

  const followedPlayer = useMemo(
    () => (liveData?.players ?? []).find((p) => p.uuid === followUuid) ?? null,
    [liveData?.players, followUuid],
  );

  const dimMeta = getDimensionMeta(dimension);
  const chunk = blockToChunk(cursorCoords.x, cursorCoords.z);
  const region = blockToRegion(cursorCoords.x, cursorCoords.z);
  const isOnline = liveData?.online ?? false;
  const totalOnline = liveData?.totalOnline ?? 0;
  const mapLabel = MAP_PREVIEW ? t('26.3 정적 지도 · 26.4 준비 중', '26.3 snapshot · Preparing 26.4') : liveData?.serviceState === 'preparing' ? t('테스트 지도 · 26.4 준비 중', 'Test map · Preparing 26.4')
    : liveData?.serviceState === 'maintenance' ? t('점검 중', 'Maintenance') : t('지도 미리보기', 'Map preview');

  const cycleSheet = () => {
    setSheetState((curr) =>
      curr === 'collapsed' ? 'half' : curr === 'half' ? 'expanded' : 'collapsed',
    );
  };

  const sheetClass =
    sheetState === 'expanded'
      ? styles.sheetExpanded
      : sheetState === 'half'
        ? styles.sheetHalf
        : styles.sheetCollapsed;

  return (
    <section
      className={styles.workspace}
      aria-label={t('StimeMC 실시간 월드 맵', 'StimeMC Live World Map')}
    >
      <div className={styles.mapStage}>
        <div ref={mapContainerRef} className={styles.mapCanvas} />

        {/* Mobile Center Crosshair Reticle */}
        <div className={styles.crosshair} aria-hidden="true" />

        {/* Top Floating HUD Controls */}
        <div className={styles.topHud}>
          <div className={styles.hudGroup}>
            <div className={styles.statusPill} role="status" aria-live="polite">
              <span
                className={`${styles.statusDot} ${!isOnline ? styles.statusDotOffline : ''}`}
                aria-hidden="true"
              />
              <span>
                {MAP_PREVIEW ? t('26.3 미리보기', '26.3 PREVIEW') : isOnline
                  ? liveData?.serviceState ? mapLabel : `LIVE · ${totalOnline}/${liveData?.maxPlayers ?? 20}`
                  : t('OFFLINE', 'OFFLINE')}
              </span>
            </div>

            <div className={styles.hudBar} role="tablist" aria-label={t('차원 선택', 'Dimensions')}>
              {MAP_DIMENSIONS.filter(dim => !MAP_PREVIEW || dim.id === 'overworld').map((dim) => {
                const active = dim.id === dimension;
                const count = liveData?.dimensionCounts?.[dim.id] ?? 0;
                return (
                  <button
                    key={dim.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`${styles.dimBtn} ${active ? styles.dimBtnActive : ''}`}
                    onClick={() => handleSwitchDimension(dim.id)}
                  >
                    <span>{language === 'ko' ? dim.labelKo : dim.labelEn}</span>
                    {isOnline && count > 0 && <span className={styles.dimCount}>{count}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.hudGroup}>
            <form className={styles.jumpForm} onSubmit={handleJumpSubmit}>
              <label className={styles.jumpLabel} htmlFor="map-jump-x">
                X
              </label>
              <input
                id="map-jump-x"
                className={styles.jumpInput}
                type="number"
                inputMode="numeric"
                placeholder={String(worldSpawn.x)}
                value={jumpX}
                onChange={(e) => setJumpX(e.target.value)}
              />
              <label className={styles.jumpLabel} htmlFor="map-jump-z">
                Z
              </label>
              <input
                id="map-jump-z"
                className={styles.jumpInput}
                type="number"
                inputMode="numeric"
                placeholder={String(worldSpawn.z)}
                value={jumpZ}
                onChange={(e) => setJumpZ(e.target.value)}
              />
              <button type="submit" className={styles.jumpSubmit}>
                {t('이동', 'GO')}
              </button>
            </form>

            <button
              type="button"
              className={`${styles.hudBtn} ${showChunkGrid ? styles.hudBtnActive : ''}`}
              aria-pressed={showChunkGrid}
              onClick={() => setShowChunkGrid((v) => !v)}
            >
              {t('청크 16', 'CHUNK')}
            </button>

            <button
              type="button"
              className={`${styles.hudBtn} ${showRegionGrid ? styles.hudBtnActive : ''}`}
              aria-pressed={showRegionGrid}
              onClick={() => setShowRegionGrid((v) => !v)}
            >
              {t('리전 512', 'REGION')}
            </button>

            {dimension === 'overworld' && slimeData && (
              <button
                type="button"
                className={`${styles.hudBtn} ${showSlimeChunks ? styles.hudBtnSlimeActive : ''}`}
                aria-pressed={showSlimeChunks}
                onClick={() => setShowSlimeChunks((v) => !v)}
              >
                {t('슬라임', 'SLIME')} {slimeData.slimeCount}
              </button>
            )}

            <button
              type="button"
              className={`${styles.hudBtn} ${showStructures ? styles.hudBtnActive : ''}`}
              aria-pressed={showStructures}
              onClick={() => setShowStructures((v) => !v)}
            >
              {t('구조물', 'STRUCT')} {enabledStructures.length}
            </button>

            <button
              type="button"
              className={styles.hudBtn}
              onClick={() => {
                setFollowUuid(null);
                flyToBlock(worldSpawn.x, worldSpawn.z, worldZoom.def);
              }}
            >
              {t('스폰', 'SPAWN')}
            </button>

            <button type="button" className={styles.hudBtn} onClick={handleShareLink}>
              {t('링크 복사', 'SHARE')}
            </button>

            <button
              type="button"
              className={`${styles.hudBtn} ${styles.desktopOnly} ${sidebarOpen ? styles.hudBtnActive : ''}`}
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen((v) => !v)}
            >
              {sidebarOpen ? t('패널 닫기', 'HIDE') : t('패널 열기', 'PANEL')}
            </button>
          </div>
        </div>

        {/* Active Player Follow Indicator */}
        {followedPlayer && (
          <div className={styles.followBanner} role="status">
            <span>
              {t(`추적 중: ${followedPlayer.displayName}`, `FOLLOWING: ${followedPlayer.displayName}`)}
            </span>
            <button
              type="button"
              className={styles.followCancelBtn}
              onClick={() => setFollowUuid(null)}
            >
              {t('해제', 'STOP')}
            </button>
          </div>
        )}

        {/* Bottom-Left Coordinate HUD + Selected Pin / Marker Card */}
        <div className={styles.coordHud}>
          {selectedMarker && (
            <article className={styles.pinCard} aria-label={selectedMarker.title}>
              <div className={styles.pinCardHead}>
                <div>
                  <p className={styles.pinCardEyebrow}>
                    {language === 'ko'
                      ? getMarkerCategoryMeta(selectedMarker.category).labelKo
                      : getMarkerCategoryMeta(selectedMarker.category).labelEn}
                    {selectedMarker.builderName ? ` · ${selectedMarker.builderName}` : ''}
                  </p>
                  <h2 className={styles.pinCardTitle}>{selectedMarker.title}</h2>
                </div>
                <button
                  type="button"
                  className={styles.iconCloseBtn}
                  onClick={() => setSelectedMarker(null)}
                  aria-label={t('닫기', 'Close')}
                >
                  ×
                </button>
              </div>
              {selectedMarker.description && (
                <p className={styles.pinCardDesc}>{selectedMarker.description}</p>
              )}
              <p className={styles.pinCardMeta}>
                Block ({selectedMarker.x}, {selectedMarker.y}, {selectedMarker.z}) ·{' '}
                {blockToRegion(selectedMarker.x, selectedMarker.z).file}
              </p>
              {(() => {
                const portal = convertPortalCoords(dimension, selectedMarker.x, selectedMarker.z);
                if (!portal) return null;
                return (
                  <div className={styles.portalRow}>
                    <span className={styles.portalCoords}>
                      {portal.targetDim === 'nether' ? t('네더 1:8', 'NETHER 1:8') : t('오버월드 8:1', 'OVERWORLD 8:1')}{' '}
                      ({portal.x}, {portal.z})
                    </span>
                    <button
                      type="button"
                      className={styles.portalJumpBtn}
                      onClick={() => handlePortalJump(portal.targetDim, portal.x, portal.z)}
                    >
                      {portal.targetDim === 'nether' ? t('네더 이동 →', 'Nether →') : t('오버월드 이동 →', 'Overworld →')}
                    </button>
                  </div>
                );
              })()}
              <div className={styles.pinCardActions}>
                <button
                  type="button"
                  className={styles.coordActionBtn}
                  onClick={() =>
                    void copyWithFallback(
                      `${selectedMarker.x} ${selectedMarker.y} ${selectedMarker.z}`,
                      t('마커 좌표를 복사했습니다.', 'Copied marker coordinates.'),
                    )
                  }
                >
                  {t('좌표 복사', 'Copy XYZ')}
                </button>
                <button type="button" className={styles.coordActionBtn} onClick={handleShareLink}>
                  {t('링크 복사', 'Copy Link')}
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    className={`${styles.coordActionBtn} ${styles.miniBtnDanger}`}
                    onClick={() => void handleDeleteMarker(selectedMarker.id)}
                  >
                    {t('삭제', 'Delete')}
                  </button>
                )}
              </div>
            </article>
          )}

          {selectedStructure && !selectedMarker && (
            <article
              className={styles.pinCard}
              aria-label={
                language === 'ko'
                  ? getStructureTypeMeta(selectedStructure.type).labelKo
                  : getStructureTypeMeta(selectedStructure.type).labelEn
              }
            >
              <div className={styles.pinCardHead}>
                <div>
                  <p
                    className={styles.pinCardEyebrow}
                    style={{ color: getStructureTypeMeta(selectedStructure.type).color }}
                  >
                    STRUCTURE
                    {formatStructureVariant(selectedStructure.rawId, language)
                      ? ` · ${formatStructureVariant(selectedStructure.rawId, language)}`
                      : ''}
                  </p>
                  <h2 className={styles.pinCardTitle}>
                    {language === 'ko'
                      ? getStructureTypeMeta(selectedStructure.type).labelKo
                      : getStructureTypeMeta(selectedStructure.type).labelEn}
                  </h2>
                </div>
                <button
                  type="button"
                  className={styles.iconCloseBtn}
                  onClick={() => setSelectedStructure(null)}
                  aria-label={t('닫기', 'Close')}
                >
                  ×
                </button>
              </div>
              <p className={styles.pinCardMeta}>
                Block (
                {selectedStructure.y !== null
                  ? `${selectedStructure.x}, ${selectedStructure.y}, ${selectedStructure.z}`
                  : `${selectedStructure.x}, ${selectedStructure.z}`}
                ) · Chunk ({blockToChunk(selectedStructure.x, selectedStructure.z).cx},{' '}
                {blockToChunk(selectedStructure.x, selectedStructure.z).cz}) ·{' '}
                {blockToRegion(selectedStructure.x, selectedStructure.z).file}
              </p>
              <p className={styles.pinCardMeta}>
                {t(
                  `스폰에서 거리 ${distanceBlocks(selectedStructure.x, selectedStructure.z, worldSpawn.x, worldSpawn.z).toLocaleString()}m`,
                  `${distanceBlocks(selectedStructure.x, selectedStructure.z, worldSpawn.x, worldSpawn.z).toLocaleString()} blocks from spawn`,
                )}
              </p>
              {(() => {
                const portal = convertPortalCoords(dimension, selectedStructure.x, selectedStructure.z);
                if (!portal) return null;
                return (
                  <div className={styles.portalRow}>
                    <span className={styles.portalCoords}>
                      {portal.targetDim === 'nether' ? t('네더 1:8', 'NETHER 1:8') : t('오버월드 8:1', 'OVERWORLD 8:1')}{' '}
                      ({portal.x}, {portal.z})
                    </span>
                    <button
                      type="button"
                      className={styles.portalJumpBtn}
                      onClick={() => handlePortalJump(portal.targetDim, portal.x, portal.z)}
                    >
                      {portal.targetDim === 'nether' ? t('네더 이동 →', 'Nether →') : t('오버월드 이동 →', 'Overworld →')}
                    </button>
                  </div>
                );
              })()}
              <div className={styles.pinCardActions}>
                <button
                  type="button"
                  className={styles.coordActionBtn}
                  onClick={() =>
                    void copyWithFallback(
                      selectedStructure.y !== null
                        ? `${selectedStructure.x} ${selectedStructure.y} ${selectedStructure.z}`
                        : `${selectedStructure.x}, ${selectedStructure.z}`,
                      t('구조물 좌표를 복사했습니다.', 'Copied structure coordinates.'),
                    )
                  }
                >
                  {selectedStructure.y !== null ? t('좌표 복사', 'Copy XYZ') : t('좌표 복사', 'Copy X,Z')}
                </button>
                <button
                  type="button"
                  className={styles.coordActionBtn}
                  onClick={() =>
                    void copyWithFallback(
                      `/tp @s ${selectedStructure.x} ${selectedStructure.y ?? 100} ${selectedStructure.z}`,
                      t('/tp 명령어를 복사했습니다.', 'Copied /tp command.'),
                    )
                  }
                >
                  /tp
                </button>
                <button type="button" className={styles.coordActionBtn} onClick={handleShareLink}>
                  {t('링크 복사', 'Link')}
                </button>
              </div>
            </article>
          )}

          {!selectedMarker && !selectedStructure && clickedPin && (
            <article className={styles.pinCard} aria-label={t('선택 좌표', 'Pinned coordinate')}>
              <div className={styles.pinCardHead}>
                <div>
                  <p className={styles.pinCardEyebrow}>PINNED BLOCK</p>
                  <h2 className={styles.pinCardTitle}>
                    X {clickedPin.x}, Z {clickedPin.z}
                  </h2>
                </div>
                <button
                  type="button"
                  className={styles.iconCloseBtn}
                  onClick={() => setClickedPin(null)}
                  aria-label={t('닫기', 'Close')}
                >
                  ×
                </button>
              </div>
              <p className={styles.pinCardMeta}>
                Chunk ({blockToChunk(clickedPin.x, clickedPin.z).cx},{' '}
                {blockToChunk(clickedPin.x, clickedPin.z).cz}) ·{' '}
                {blockToRegion(clickedPin.x, clickedPin.z).file}
                {dimension === 'overworld' &&
                  slimeData &&
                  isSlimeChunk(
                    slimeData,
                    blockToChunk(clickedPin.x, clickedPin.z).cx,
                    blockToChunk(clickedPin.x, clickedPin.z).cz,
                  ) && <span className={styles.slimeBadge}>SLIME CHUNK</span>}
              </p>
              {(() => {
                const portal = convertPortalCoords(dimension, clickedPin.x, clickedPin.z);
                if (!portal) return null;
                return (
                  <div className={styles.portalRow}>
                    <span className={styles.portalCoords}>
                      {portal.targetDim === 'nether' ? t('네더 1:8', 'NETHER 1:8') : t('오버월드 8:1', 'OVERWORLD 8:1')}{' '}
                      ({portal.x}, {portal.z})
                    </span>
                    <button
                      type="button"
                      className={styles.portalJumpBtn}
                      onClick={() => handlePortalJump(portal.targetDim, portal.x, portal.z)}
                    >
                      {portal.targetDim === 'nether' ? t('네더 이동 →', 'Nether →') : t('오버월드 이동 →', 'Overworld →')}
                    </button>
                  </div>
                );
              })()}
              <div className={styles.pinCardActions}>
                <button
                  type="button"
                  className={styles.coordActionBtn}
                  onClick={() =>
                    void copyWithFallback(
                      `${clickedPin.x}, ${clickedPin.z}`,
                      t('X, Z 좌표를 복사했습니다.', 'Copied X, Z coordinates.'),
                    )
                  }
                >
                  {t('좌표 복사', 'Copy X,Z')}
                </button>
                <button
                  type="button"
                  className={styles.coordActionBtn}
                  onClick={() =>
                    void copyWithFallback(
                      `/tp @s ${clickedPin.x} 100 ${clickedPin.z}`,
                      t('/tp 명령어를 복사했습니다.', 'Copied /tp command.'),
                    )
                  }
                >
                  /tp
                </button>
                <button type="button" className={styles.coordActionBtn} onClick={handleShareLink}>
                  {t('링크 복사', 'Link')}
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    className={styles.coordActionBtn}
                    onClick={() => {
                      setActiveTab('markers');
                      setShowAdminForm(true);
                      setSidebarOpen(true);
                      setSheetState('expanded');
                      setNewX(String(clickedPin.x));
                      setNewZ(String(clickedPin.z));
                    }}
                  >
                    + {t('마커 추가', 'Add Marker')}
                  </button>
                )}
              </div>
            </article>
          )}

          <div className={styles.coordBox}>
            <span className={styles.coordMetric}>
              <span className={styles.coordKey}>BLOCK</span>
              <span className={styles.coordVal}>
                {cursorCoords.x}, {cursorCoords.z}
              </span>
            </span>
            <span className={styles.coordMetric}>
              <span className={styles.coordKey}>CHUNK</span>
              <span className={`${styles.coordVal} ${styles.coordValCyan}`}>
                {chunk.cx}, {chunk.cz}
              </span>
            </span>
            <span className={styles.coordMetric}>
              <span className={styles.coordKey}>REGION</span>
              <span className={`${styles.coordVal} ${styles.coordValOrange}`}>
                r.{region.rx}.{region.rz}
              </span>
            </span>
            {dimension === 'overworld' && slimeData && isSlimeChunk(slimeData, chunk.cx, chunk.cz) && (
              <span className={styles.slimeBadge}>{t('슬라임 청크', 'SLIME')}</span>
            )}
            <button
              type="button"
              className={styles.coordActionBtn}
              onClick={() =>
                void copyWithFallback(
                  `${cursorCoords.x}, ${cursorCoords.z}`,
                  t('현재 좌표를 복사했습니다.', 'Copied coordinates.'),
                )
              }
            >
              {t('복사', 'COPY')}
            </button>
          </div>
        </div>

        {/* Toast & Manual Copy Fallback */}
        {toast && (
          <div className={styles.toast} role="status" aria-live="polite">
            <span>{toast.message}</span>
            {toast.manualValue && (
              <input
                type="text"
                readOnly
                value={toast.manualValue}
                className={styles.manualCopyInput}
                onFocus={(e) => e.currentTarget.select()}
                aria-label={t('수동 복사 텍스트', 'Manual copy value')}
              />
            )}
          </div>
        )}
      </div>

      {/* Right Sidebar (Desktop) / 3-State Bottom Sheet (Mobile) */}
      <aside
        className={`${styles.sidebar} ${!sidebarOpen ? styles.sidebarCollapsed : ''} ${sheetClass}`}
        aria-label={t('월드 탐색 패널', 'World explorer panel')}
      >
        <div className={styles.sheetHandleRow} onClick={cycleSheet}>
          <button type="button" className={styles.sheetHandleBtn}>
            <span>
              {language === 'ko' ? dimMeta.labelKo : dimMeta.labelEn} ·{' '}
              {t(`구조물 ${dimStructures.length}`, `${dimStructures.length} structs`)} ·{' '}
              {liveData?.serviceState ? mapLabel : t(`접속 ${totalOnline}명`, `${totalOnline} online`)}
            </span>
          </button>
          <button
            type="button"
            className={styles.sheetCycleBtn}
            onClick={(e) => {
              e.stopPropagation();
              cycleSheet();
            }}
          >
            {sheetState === 'collapsed'
              ? t('펼치기 ▲', 'OPEN ▲')
              : sheetState === 'half'
                ? t('전체 ▲', 'FULL ▲')
                : t('접기 ▼', 'CLOSE ▼')}
          </button>
        </div>

        <header className={styles.sidebarHeader}>
          <div>
            <h1 className={styles.sidebarTitle}>
              {language === 'ko' ? dimMeta.labelKo : dimMeta.labelEn}
            </h1>
            <p className={styles.sidebarMeta}>
              {language === 'ko' ? dimMeta.subtitleKo : dimMeta.subtitleEn}
            </p>
          </div>
          <span className={styles.tabBadge}>
            {MAP_PREVIEW ? 'PREVIEW' : liveData?.source === 'local'
              ? 'LOCAL'
              : liveData?.source === 'origin'
                ? 'EDGE'
                : 'OFFLINE'}
          </span>
        </header>

        <div className={styles.tabRow} role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'structures'}
            className={`${styles.tabBtn} ${activeTab === 'structures' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('structures')}
          >
            <span>{t('구조물', 'Structures')}</span>
            <span className={styles.tabBadge}>{dimStructures.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'players'}
            className={`${styles.tabBtn} ${activeTab === 'players' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('players')}
          >
            <span>{t('플레이어', 'Players')}</span>
            {!liveData?.serviceState && <span className={styles.tabBadge}>{liveData?.playerCount ?? 0}</span>}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'markers'}
            className={`${styles.tabBtn} ${activeTab === 'markers' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('markers')}
          >
            <span>{t('마커', 'Markers')}</span>
            <span className={styles.tabBadge}>{markers.length}</span>
          </button>
        </div>

        <div className={styles.sidebarBody}>
          {activeTab === 'structures' ? (
            <>
              <div className={styles.structPresetRow}>
                <button
                  type="button"
                  className={styles.structPresetBtn}
                  onClick={() => applyStructurePreset('all')}
                >
                  {t('전체 켜기', 'ALL ON')}
                </button>
                <button
                  type="button"
                  className={styles.structPresetBtn}
                  onClick={() => applyStructurePreset('major')}
                >
                  {t('주요만', 'MAJOR')}
                </button>
                <button
                  type="button"
                  className={styles.structPresetBtn}
                  onClick={() => applyStructurePreset('none')}
                >
                  {t('전체 끄기', 'ALL OFF')}
                </button>
              </div>

              <div className={styles.structGrid} role="group" aria-label={t('구조물 필터', 'Structure filters')}>
                {displayedStructureTypes.map((meta) => {
                  const count = structureCountsByType.get(meta.id) ?? 0;
                  const on = showStructures && !disabledStructTypes.has(meta.id);
                  return (
                    <button
                      key={meta.id}
                      type="button"
                      aria-pressed={on}
                      className={`${styles.structChip} ${on ? styles.structChipOn : ''} ${count === 0 ? styles.structChipEmpty : ''}`}
                      style={on ? { borderColor: `${meta.color}88` } : undefined}
                      onClick={() => toggleStructureType(meta.id)}
                    >
                      <span className={styles.structChipLeft}>
                        <span
                          className={styles.structGlyph}
                          style={{ color: meta.color }}
                          aria-hidden="true"
                          dangerouslySetInnerHTML={{ __html: getStructureGlyphSvg(meta.glyph) }}
                        />
                        <span>{language === 'ko' ? meta.labelKo : meta.labelEn}</span>
                      </span>
                      <span className={styles.structCount}>{count}</span>
                    </button>
                  );
                })}
              </div>

              {discoveredStructureTypes.length > 0 && undiscoveredStructureTypes.length > 0 && (
                <button
                  type="button"
                  className={styles.structExpandBtn}
                  onClick={() => setShowEmptyStructTypes((prev) => !prev)}
                >
                  {showEmptyStructTypes
                    ? t('미발견 구조물 접기 ▲', 'HIDE UNDISCOVERED ▲')
                    : t(
                        `미발견 구조물 +${undiscoveredStructureTypes.length}종 더보기 ▼`,
                        `SHOW +${undiscoveredStructureTypes.length} UNDISCOVERED TYPES ▼`,
                      )}
                </button>
              )}

              <p className={styles.structSectionLabel}>
                <span>{t('가까운 구조물 (거리순)', 'NEAREST STRUCTURES')}</span>
                <span>{nearestStructures.length}</span>
              </p>

              <input
                type="search"
                className={styles.searchInput}
                placeholder={t('마을, 스포너, 자수정, 산림 대저택 검색...', 'Search villages, spawners, geodes...')}
                value={structureSearch}
                onChange={(e) => setStructureSearch(e.target.value)}
                aria-label={t('구조물 검색', 'Search structures')}
              />

              {dimStructures.length === 0 && (
                <div className={styles.noticeCard}>
                  {t(
                    '현재 이 차원에 생성·추출된 구조물이 아직 없습니다. 프리젠/탐험이 진행되면 30분 주기로 자동 반영됩니다.',
                    'No generated structures extracted for this dimension yet. Structures update automatically as chunks are generated.',
                  )}
                </div>
              )}

              <div className={styles.list}>
                {nearestStructures.map(({ structure, dist }) => {
                  const meta = getStructureTypeMeta(structure.type);
                  const variant = formatStructureVariant(structure.rawId, language);
                  return (
                    <div key={structure.id} className={styles.itemCard}>
                      <button
                        type="button"
                        className={styles.itemMainBtn}
                        onClick={() => {
                          setClickedPin(null);
                          setSelectedMarker(null);
                          setSelectedStructure(structure);
                          flyToBlock(structure.x, structure.z, Math.max(mapRef.current?.getZoom() ?? worldZoom.max, worldZoom.max));
                        }}
                      >
                        <span
                          className={styles.avatarBox}
                          style={{ borderColor: `${meta.color}88`, color: meta.color }}
                          aria-hidden="true"
                          dangerouslySetInnerHTML={{ __html: getStructureGlyphSvg(meta.glyph) }}
                        />
                        <span className={styles.itemText}>
                          <span className={styles.itemTitle}>
                            <span>{language === 'ko' ? meta.labelKo : meta.labelEn}</span>
                          </span>
                          <span className={styles.itemSub}>
                            {variant ? `${variant} · ` : ''}
                            {structure.y !== null
                              ? `${structure.x}, Y ${structure.y}, ${structure.z}`
                              : `X ${structure.x}, Z ${structure.z}`}
                          </span>
                        </span>
                      </button>
                      <span className={styles.distPill}>{dist.toLocaleString()}m</span>
                    </div>
                  );
                })}
              </div>
            </>
          ) : activeTab === 'players' ? (
            <>
              <input
                type="search"
                className={styles.searchInput}
                placeholder={t('플레이어 닉네임 검색...', 'Filter players...')}
                value={playerSearch}
                onChange={(e) => setPlayerSearch(e.target.value)}
                aria-label={t('플레이어 검색', 'Search players')}
              />

              {!MAP_PREVIEW && !isOnline && (
                <div className={styles.noticeCard}>
                  <strong>{t('실시간 서버 연결 대기 중', 'Waiting for live map origin')}</strong>
                  <br />
                  {t(
                    '현재 실시간 플레이어 응답이 오프라인 상태입니다. 좌표 탐색과 공개 마커는 계속 이용할 수 있습니다.',
                    'Live player telemetry is currently offline. Coordinate exploration and public markers remain available.',
                  )}
                </div>
              )}

              {(MAP_PREVIEW || (isOnline && liveData?.serviceState)) && <div className={styles.noticeCard}>{mapLabel}</div>}
              {isOnline && !liveData?.serviceState && liveData?.visibility === 'hidden' && (
                <div className={styles.noticeCard}>
                  <strong>{t('기지 위치 보호 모드 활성', 'Coordinate privacy mode enabled')}</strong>
                  <br />
                  {t(
                    `현재 총 ${totalOnline}명이 접속 중입니다. 운영 정책에 따라 실시간 플레이어 좌표는 비공개 상태입니다.`,
                    `${totalOnline} player(s) currently online. Live coordinates are masked under server privacy policy.`,
                  )}
                </div>
              )}

              {isOnline && liveData?.visibility === 'public' && filteredPlayers.length === 0 && (
                <div className={styles.noticeCard}>
                  {totalOnline === 0
                    ? t(
                        '현재 이 월드에 표시되는 온라인 플레이어가 없습니다. 인게임에서 /squaremap hide 로 본인 위치를 숨길 수 있습니다.',
                        'No visible players online in this dimension. Players can hide themselves in-game with /squaremap hide.',
                      )
                    : t(
                        '현재 선택한 차원(또는 검색어)에 표시되는 플레이어가 없습니다.',
                        'No visible players match this dimension or search query.',
                      )}
                </div>
              )}

              <div className={styles.list}>
                {filteredPlayers.map((player) => {
                  const avatarUrl =
                    player.edition === 'java' ? getJavaAvatarUrl(player.uuid) : null;
                  const isFollowed = followUuid === player.uuid;
                  return (
                    <div key={player.uuid} className={styles.itemCard}>
                      <button
                        type="button"
                        className={styles.itemMainBtn}
                        onClick={() => flyToBlock(player.x, player.z)}
                      >
                        <span
                          className={`${styles.avatarBox} ${player.edition === 'bedrock' ? styles.avatarBoxBedrock : ''}`}
                        >
                          {player.edition === 'bedrock' ? (
                            'BE'
                          ) : (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={avatarUrl ?? ''} alt="" width={32} height={32} />
                          )}
                        </span>
                        <span className={styles.itemText}>
                          <span className={styles.itemTitle}>
                            <span>{player.displayName}</span>
                            <span
                              className={`${styles.editionTag} ${player.edition === 'bedrock' ? styles.editionTagBedrock : ''}`}
                            >
                              {player.edition === 'bedrock' ? 'BE' : 'JAVA'}
                            </span>
                          </span>
                          <span className={styles.itemSub}>
                            X {Math.round(player.x)}, Y {player.y}, Z {Math.round(player.z)}
                          </span>
                        </span>
                      </button>

                      <button
                        type="button"
                        className={`${styles.miniBtn} ${isFollowed ? styles.miniBtnActive : ''}`}
                        onClick={() => {
                          if (isFollowed) {
                            setFollowUuid(null);
                          } else {
                            setFollowUuid(player.uuid);
                            flyToBlock(player.x, player.z);
                          }
                        }}
                      >
                        {isFollowed ? t('추적 중', 'FOLLOWING') : t('추적', 'FOLLOW')}
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <input
                type="search"
                className={styles.searchInput}
                placeholder={t('건축물·마을·제작자 검색...', 'Filter builds, towns, builders...')}
                value={markerSearch}
                onChange={(e) => setMarkerSearch(e.target.value)}
                aria-label={t('마커 검색', 'Search markers')}
              />

              <div className={styles.chipRow}>
                <button
                  type="button"
                  className={`${styles.chip} ${categoryFilter === 'all' ? styles.chipActive : ''}`}
                  onClick={() => setCategoryFilter('all')}
                >
                  {t('전체', 'All')}
                </button>
                {MAP_MARKER_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`${styles.chip} ${categoryFilter === cat.id ? styles.chipActive : ''}`}
                    onClick={() => setCategoryFilter(cat.id)}
                  >
                    {language === 'ko' ? cat.labelKo : cat.labelEn}
                  </button>
                ))}
              </div>

              {isAdmin && (
                <div>
                  <button
                    type="button"
                    className={styles.formSubmit}
                    style={{ width: '100%' }}
                    onClick={() => setShowAdminForm((v) => !v)}
                  >
                    {showAdminForm
                      ? t('마커 입력 닫기', 'Close Marker Form')
                      : t('+ 새 거점/건축물 마커 등록', '+ Add Showcase Marker')}
                  </button>
                </div>
              )}

              {isAdmin && showAdminForm && (
                <form className={styles.adminForm} onSubmit={handleCreateMarker}>
                  <p className={styles.adminFormTitle}>
                    ADMIN MARKER · {language === 'ko' ? dimMeta.labelKo : dimMeta.labelEn}
                  </p>
                  <input
                    className={styles.formField}
                    type="text"
                    required
                    maxLength={60}
                    placeholder={t('제목 (예: 중앙 스폰 광장)', 'Title (e.g. Spawn Plaza)')}
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                  />
                  <select
                    className={styles.formSelect}
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as MapMarkerCategoryId)}
                  >
                    {MAP_MARKER_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {language === 'ko' ? cat.labelKo : cat.labelEn}
                      </option>
                    ))}
                  </select>
                  <input
                    className={styles.formField}
                    type="text"
                    maxLength={40}
                    placeholder={t('제작자 (선택)', 'Builder name (optional)')}
                    value={newBuilder}
                    onChange={(e) => setNewBuilder(e.target.value)}
                  />
                  <div className={styles.coordGrid3}>
                    <input
                      className={styles.formField}
                      type="number"
                      required
                      placeholder="X"
                      value={newX}
                      onChange={(e) => setNewX(e.target.value)}
                    />
                    <input
                      className={styles.formField}
                      type="number"
                      placeholder="Y"
                      value={newY}
                      onChange={(e) => setNewY(e.target.value)}
                    />
                    <input
                      className={styles.formField}
                      type="number"
                      required
                      placeholder="Z"
                      value={newZ}
                      onChange={(e) => setNewZ(e.target.value)}
                    />
                  </div>
                  <textarea
                    className={styles.formTextarea}
                    rows={2}
                    maxLength={400}
                    placeholder={t('간단한 설명 (선택)', 'Short description (optional)')}
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                  />
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                    <input
                      type="checkbox"
                      checked={newPublic}
                      onChange={(e) => setNewPublic(e.target.checked)}
                    />
                    <span>{t('공개 마커로 표시', 'Publicly visible')}</span>
                  </label>
                  {adminError && <p className={styles.formError}>{adminError}</p>}
                  <button type="submit" className={styles.formSubmit} disabled={submittingMarker}>
                    {submittingMarker ? t('저장 중...', 'Saving...') : t('마커 저장', 'Save Marker')}
                  </button>
                </form>
              )}

              {!markersSchemaReady && isAdmin && (
                <div className={styles.noticeCard}>
                  {t(
                    'Supabase에 20261209_map_markers.sql 마이그레이션을 적용하면 마커 저장이 활성화됩니다.',
                    'Apply database/migrations/20261209_map_markers.sql on Supabase to enable marker persistence.',
                  )}
                </div>
              )}

              {visibleMarkers.length === 0 && (
                <div className={styles.noticeCard}>
                  {t(
                    '아직 이 차원에 등록된 주요 거점·건축물 마커가 없습니다. 지도를 클릭하면 원하는 좌표의 청크·리전을 확인하고 링크를 공유할 수 있습니다.',
                    'No showcase markers registered in this dimension yet. Click anywhere on the map to inspect chunk/region coordinates and copy a share link.',
                  )}
                </div>
              )}

              <div className={styles.list}>
                {visibleMarkers.map((m) => {
                  const cat = getMarkerCategoryMeta(m.category);
                  return (
                    <div key={m.id} className={styles.itemCard}>
                      <button
                        type="button"
                        className={styles.itemMainBtn}
                        onClick={() => {
                          setClickedPin(null);
                          setSelectedMarker(m);
                          flyToBlock(m.x, m.z);
                        }}
                      >
                        <span
                          className={styles.markerSwatch}
                          style={{ background: cat.color }}
                          aria-hidden="true"
                        />
                        <span className={styles.itemText}>
                          <span className={styles.itemTitle}>
                            <span>{m.title}</span>
                            {!m.isPublic && <span className={styles.editionTag}>HIDDEN</span>}
                          </span>
                          <span className={styles.itemSub}>
                            {language === 'ko' ? cat.labelKo : cat.labelEn} · X {m.x}, Z {m.z}
                          </span>
                        </span>
                      </button>

                      {isAdmin && (
                        <button
                          type="button"
                          className={`${styles.miniBtn} ${styles.miniBtnDanger}`}
                          onClick={() => void handleDeleteMarker(m.id)}
                        >
                          {t('삭제', 'DEL')}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <footer className={styles.sidebarFooter}>
          <span>
            {structuresData?.generatedAt
              ? `${t('구조물 갱신', 'Sync')} · ${formatRelativeSyncTime(structuresData.generatedAt, language)}`
              : t('좌표 클릭으로 핀 고정', 'Click map to drop pin')}
          </span>
          <span className={styles.footerActions}>
            <button
              type="button"
              className={styles.footerRefreshBtn}
              disabled={refreshingFeatures}
              onClick={() => void loadWorldFeatures(true)}
            >
              {refreshingFeatures ? t('갱신 중...', 'Syncing...') : t('새로고침', 'Refresh')}
            </button>
            <span>/squaremap hide</span>
          </span>
        </footer>
      </aside>
    </section>
  );
}
