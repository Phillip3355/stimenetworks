/**
 * Official Minecraft 1.21.4 Cherry Grove block texture atlas & IntegratedPBR loader.
 * Primary assets are baked into /textures/mc-cherry-atlas.png (12.9 KB) and
 * /textures/mc-cherry-pbr.png (4.0 KB) for instant local load with zero external requests.
 * Also provides a lightweight instant synchronous fallback buffer for frame-0 readiness.
 */

export const ATLAS_TILES = 16;
export const TILE_SIZE = 16;
export const ATLAS_SIZE = ATLAS_TILES * TILE_SIZE; // 256

export const TileId = {
  GRASS_TOP: 0,
  GRASS_SIDE: 1,
  DIRT: 2,
  STONE: 3,
  COBBLESTONE: 4,
  MOSSY_COBBLE: 5,
  STONE_BRICKS: 6,
  CHISELED_STONE_BRICKS: 7,
  CHERRY_LOG_SIDE: 8,
  CHERRY_LOG_TOP: 9,
  CHERRY_LEAVES: 10,
  IRON_BLOCK: 11,
  BEACON_GLASS: 12,
  OBSIDIAN: 13,
  BEACON_CORE: 14,
  LANTERN: 15,
  CAMPFIRE_LOG: 16,
  CHAIN: 17,
  SHORT_GRASS: 18,
  PINK_PETALS: 19,
  CHERRY_PLANKS: 20,
  DEEPSLATE: 21,
  MOSS_VINE: 22,
  MOSSY_STONE_BRICKS: 23,
  CRACKED_STONE_BRICKS: 24,
  MOSS_BLOCK: 25,
  OXEYE_DAISY: 26,
  ALLIUM: 27,
  CAMPFIRE_LOG_LIT: 28,
  CAMPFIRE_FIRE: 29,
  CHERRY_SAPLING: 30,
} as const;

export type TileIdValue = (typeof TileId)[keyof typeof TileId];

export interface MinecraftAtlasData {
  size: number;
  albedo: Uint8Array;
  pbr: Uint8Array; // R=smoothness, G=packed(metallic>128, sss<128), B=emissive, A=255
}

export interface LoadedAtlasImages {
  albedo: HTMLImageElement;
  pbr: HTMLImageElement;
}

const ATLAS_ALBEDO_URL = '/textures/mc-cherry-atlas.png';
const ATLAS_PBR_URL = '/textures/mc-cherry-pbr.png';

let cachedImagesPromise: Promise<LoadedAtlasImages | null> | null = null;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

/**
 * Loads the authentic baked Minecraft 1.21.4 texture & PBR atlases from /public/textures/.
 * Cached across replays so subsequent intro views upload instantaneously.
 */
export function loadMinecraftAtlasImages(): Promise<LoadedAtlasImages | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (!cachedImagesPromise) {
    cachedImagesPromise = Promise.all([
      loadImage(ATLAS_ALBEDO_URL),
      loadImage(ATLAS_PBR_URL),
    ])
      .then(([albedo, pbr]) => ({ albedo, pbr }))
      .catch(() => null);
  }
  return cachedImagesPromise;
}

/**
 * Instant neutral fallback buffer used only for the ~2ms before static PNGs finish decoding
 * (or if static texture assets are unavailable). Uses exact same A=255 PBR packing.
 */
export function generateFallbackAtlas(): MinecraftAtlasData {
  const albedo = new Uint8Array(ATLAS_SIZE * ATLAS_SIZE * 4);
  const pbr = new Uint8Array(ATLAS_SIZE * ATLAS_SIZE * 4);

  const fillTile = (
    tile: TileIdValue,
    r: number,
    g: number,
    b: number,
    a = 255,
    smooth = 32,
    metal = 0,
    emissive = 0,
    sss = 0,
  ) => {
    const tx = (tile % ATLAS_TILES) * TILE_SIZE;
    const ty = Math.floor(tile / ATLAS_TILES) * TILE_SIZE;
    const gPacked =
      metal > 0
        ? Math.min(255, Math.round(128 + metal * (127 / 255)))
        : sss > 0
          ? Math.max(0, Math.round(128 - sss * (128 / 255)))
          : 128;
    for (let y = 0; y < TILE_SIZE; y += 1) {
      for (let x = 0; x < TILE_SIZE; x += 1) {
        const idx = ((ty + y) * ATLAS_SIZE + (tx + x)) * 4;
        albedo[idx] = r;
        albedo[idx + 1] = g;
        albedo[idx + 2] = b;
        albedo[idx + 3] = a;
        pbr[idx] = smooth;
        pbr[idx + 1] = gPacked;
        pbr[idx + 2] = emissive;
        pbr[idx + 3] = 255;
      }
    }
  };

  fillTile(TileId.GRASS_TOP, 118, 178, 78, 255, 26, 0, 0, 42);
  fillTile(TileId.GRASS_SIDE, 128, 92, 62);
  fillTile(TileId.DIRT, 134, 96, 67);
  fillTile(TileId.STONE, 126, 126, 126);
  fillTile(TileId.COBBLESTONE, 120, 120, 120);
  fillTile(TileId.MOSSY_COBBLE, 108, 126, 98);
  fillTile(TileId.STONE_BRICKS, 124, 124, 126);
  fillTile(TileId.CHISELED_STONE_BRICKS, 122, 122, 126);
  fillTile(TileId.CHERRY_LOG_SIDE, 56, 32, 44);
  fillTile(TileId.CHERRY_LOG_TOP, 224, 172, 184);
  fillTile(TileId.CHERRY_LEAVES, 240, 168, 198, 255, 32, 0, 0, 230);
  fillTile(TileId.IRON_BLOCK, 220, 224, 230, 255, 215, 224);
  fillTile(TileId.BEACON_GLASS, 140, 230, 240, 64, 240, 20, 32);
  fillTile(TileId.OBSIDIAN, 20, 14, 34, 255, 160, 25);
  fillTile(TileId.BEACON_CORE, 110, 245, 242, 255, 240, 0, 245);
  fillTile(TileId.LANTERN, 255, 195, 86, 255, 180, 0, 240);
  fillTile(TileId.CAMPFIRE_LOG, 110, 74, 46);
  fillTile(TileId.CHAIN, 76, 86, 102, 255, 175, 205);
  fillTile(TileId.SHORT_GRASS, 112, 172, 72, 255, 24, 0, 0, 195);
  fillTile(TileId.PINK_PETALS, 245, 176, 206, 255, 30, 0, 0, 215);
  fillTile(TileId.CHERRY_PLANKS, 228, 178, 188);
  fillTile(TileId.DEEPSLATE, 72, 74, 82);
  fillTile(TileId.MOSS_VINE, 94, 142, 64, 255, 30, 0, 0, 170);
  fillTile(TileId.MOSSY_STONE_BRICKS, 114, 126, 108);
  fillTile(TileId.CRACKED_STONE_BRICKS, 120, 120, 122);
  fillTile(TileId.MOSS_BLOCK, 98, 134, 56, 255, 26, 0, 0, 48);
  fillTile(TileId.OXEYE_DAISY, 235, 235, 230, 255, 28, 0, 0, 200);
  fillTile(TileId.ALLIUM, 198, 132, 224, 255, 28, 0, 0, 200);
  fillTile(TileId.CAMPFIRE_LOG_LIT, 240, 136, 42, 255, 160, 0, 220);
  fillTile(TileId.CAMPFIRE_FIRE, 255, 180, 56, 255, 180, 0, 255);
  fillTile(TileId.CHERRY_SAPLING, 242, 168, 200, 255, 28, 0, 0, 200);

  return { size: ATLAS_SIZE, albedo, pbr };
}
