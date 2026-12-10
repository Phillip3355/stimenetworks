import { ATLAS_TILES, TileId, type TileIdValue } from './minecraftTextures';

/**
 * Hand-crafted Grand Cherry Grove Sanctuary Floating Island (23 x 19 blocks).
 * Designed with strict authentic Minecraft rules & lush architectural framing:
 *  - Wide-open central Beacon Shrine Plaza (100% unobstructed sky above the Beacon!)
 *  - Two asymmetric 1.20 Cherry Blossom Trees framing left-front & back-right
 *  - Exact vanilla sub-voxel models for Lanterns, Iron Chains, Stone Brick Stairs,
 *    3-part Beacon, Cherry Wood Slabs/Bridge, and a glowing Campfire nook
 *  - Multi-tiered Mossy Spring Grotto, crystal stream & wide 2-block cliff waterfall
 *  - Official 1.21.4 Mojang textures for mossy/cracked stone bricks, moss blocks,
 *    pink petals, wildflowers (oxeye daisy & allium), cherry sapling & glow-berry vines
 */

export const enum BlockType {
  AIR = 0,
  GRASS = 1,
  DIRT = 2,
  STONE = 3,
  COBBLESTONE = 4,
  MOSSY_COBBLE = 5,
  STONE_BRICKS = 6,
  CHISELED_STONE_BRICKS = 7,
  CHERRY_LOG = 8,
  CHERRY_LEAVES = 9,
  IRON_BLOCK = 10,
  DEEPSLATE = 11,
  OBSIDIAN = 12,
  CHERRY_PLANKS = 13,
  WATER = 14,
  MOSSY_STONE_BRICKS = 15,
  CRACKED_STONE_BRICKS = 16,
  MOSS_BLOCK = 17,
}

export interface MeshBufferData {
  vertices: Float32Array;
  indices: Uint32Array;
  vertexCount: number;
  indexCount: number;
}

export interface IslandSceneGeometry {
  opaque: MeshBufferData;       // Solid blocks + sub-voxel props (backface culled)
  cutout: MeshBufferData;       // Leaves, grass, flowers, chains, vines, pink petals, campfire fire
  translucent: MeshBufferData;  // Beacon outer glass shell
  water: MeshBufferData;        // Spring pool, mini-cascade & 2-block waterfall (9 floats/vert)
  lanternLights: readonly [number, number, number][]; // 6 warm lights (5 lanterns + 1 campfire)
  campfirePos: readonly [number, number, number];
  beaconPos: readonly [number, number, number];
  cherryCanopyBounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    minZ: number;
    maxZ: number;
  };
  waterfallOrigin: readonly [number, number, number];
}

export const VERT_FLAG_SOLID = 0.0;
export const VERT_FLAG_CUTOUT_STATIC = 0.75;
export const VERT_FLAG_LEAVES = 1.0;
export const VERT_FLAG_FOLIAGE = 2.0;
export const VERT_FLAG_BEACON_CORE = 3.0;
export const VERT_FLAG_LANTERN = 4.0;
export const VERT_FLAG_BEACON_GLASS = 5.0;

function keyOf(x: number, y: number, z: number): string {
  return `${x},${y},${z}`;
}

function tileUV(tile: TileIdValue): readonly [number, number, number, number] {
  const tx = tile % ATLAS_TILES;
  const ty = Math.floor(tile / ATLAS_TILES);
  const step = 1 / ATLAS_TILES;
  const eps = 0.0004;
  return [
    tx * step + eps,
    ty * step + eps,
    (tx + 1) * step - eps,
    (ty + 1) * step - eps,
  ];
}

function subTileUV(
  tile: TileIdValue,
  px0: number,
  py0: number,
  px1: number,
  py1: number,
): readonly [number, number, number, number] {
  const tx = tile % ATLAS_TILES;
  const ty = Math.floor(tile / ATLAS_TILES);
  const step = 1 / ATLAS_TILES;
  const eps = 0.0003;
  return [
    (tx + px0 / 16) * step + eps,
    (ty + py0 / 16) * step + eps,
    (tx + px1 / 16) * step - eps,
    (ty + py1 / 16) * step - eps,
  ];
}

class MeshBuilder {
  private verts: number[] = [];
  private idxs: number[] = [];

  addQuad(
    v0: readonly [number, number, number],
    v1: readonly [number, number, number],
    v2: readonly [number, number, number],
    v3: readonly [number, number, number],
    n: readonly [number, number, number],
    uv: readonly [number, number, number, number],
    ao: readonly [number, number, number, number],
    flag: number | readonly [number, number, number, number],
  ) {
    const base = this.verts.length / 10;
    const [u0, t0, u1, t1] = uv;
    const pts = [v0, v1, v2, v3];
    const uvs: readonly (readonly [number, number])[] = [
      [u0, t0],
      [u0, t1],
      [u1, t1],
      [u1, t0],
    ];
    for (let i = 0; i < 4; i += 1) {
      const vf = typeof flag === 'number' ? flag : flag[i];
      this.verts.push(
        pts[i][0], pts[i][1], pts[i][2],
        n[0], n[1], n[2],
        uvs[i][0], uvs[i][1],
        ao[i],
        vf,
      );
    }
    if (ao[0] + ao[2] >= ao[1] + ao[3]) {
      this.idxs.push(base, base + 1, base + 2, base, base + 2, base + 3);
    } else {
      this.idxs.push(base + 1, base + 2, base + 3, base + 1, base + 3, base);
    }
  }

  addBoxUV(
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    uvs: {
      top: readonly [number, number, number, number];
      bottom: readonly [number, number, number, number];
      side: readonly [number, number, number, number];
    },
    ao = 1.0,
    flag = VERT_FLAG_SOLID,
    faces?: {
      top?: boolean;
      bottom?: boolean;
      front?: boolean;
      back?: boolean;
      right?: boolean;
      left?: boolean;
    },
  ) {
    const ao4: readonly [number, number, number, number] = [ao, ao, ao, ao];
    // +Y
    if (faces?.top !== false) {
      this.addQuad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [0, 1, 0], uvs.top, ao4, flag);
    }
    // -Y
    if (faces?.bottom !== false) {
      this.addQuad([x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [0, -1, 0], uvs.bottom, ao4, flag);
    }
    // +Z
    if (faces?.front !== false) {
      this.addQuad([x0, y1, z1], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [0, 0, 1], uvs.side, ao4, flag);
    }
    // -Z
    if (faces?.back !== false) {
      this.addQuad([x1, y1, z0], [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [0, 0, -1], uvs.side, ao4, flag);
    }
    // +X
    if (faces?.right !== false) {
      this.addQuad([x1, y1, z1], [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [1, 0, 0], uvs.side, ao4, flag);
    }
    // -X
    if (faces?.left !== false) {
      this.addQuad([x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [-1, 0, 0], uvs.side, ao4, flag);
    }
  }

  addBox(
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    tiles: { top: TileIdValue; bottom: TileIdValue; side: TileIdValue },
    ao = 1.0,
    flag = VERT_FLAG_SOLID,
    subUvSides?: readonly [number, number, number, number],
    faces?: {
      top?: boolean;
      bottom?: boolean;
      front?: boolean;
      back?: boolean;
      right?: boolean;
      left?: boolean;
    },
  ) {
    this.addBoxUV(
      x0, y0, z0, x1, y1, z1,
      {
        top: tileUV(tiles.top),
        bottom: tileUV(tiles.bottom),
        side: subUvSides ?? tileUV(tiles.side),
      },
      ao,
      flag,
      faces,
    );
  }

  addCrossCard(
    bx: number,
    by: number,
    bz: number,
    uvA: readonly [number, number, number, number],
    uvB: readonly [number, number, number, number],
    flag: number,
    inset = 0.14,
    height = 1.0,
    ao = 0.94,
    rootStatic = true,
  ) {
    const x0 = bx + inset;
    const x1 = bx + 1 - inset;
    const z0 = bz + inset;
    const z1 = bz + 1 - inset;
    const y0 = by + 0.004;
    const y1 = by + height;
    const aoQuad: readonly [number, number, number, number] = [ao, ao * 0.84, ao * 0.84, ao];
    const botFlag = rootStatic && flag === VERT_FLAG_FOLIAGE ? VERT_FLAG_CUTOUT_STATIC : flag;
    const flags: readonly [number, number, number, number] = [flag, botFlag, botFlag, flag];

    this.addQuad([x0, y1, z0], [x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [0, 1, 0], uvA, aoQuad, flags);
    this.addQuad([x0, y1, z1], [x0, y0, z1], [x1, y0, z0], [x1, y1, z0], [0, 1, 0], uvB, aoQuad, flags);
  }

  build(): MeshBufferData {
    return {
      vertices: new Float32Array(this.verts),
      indices: new Uint32Array(this.idxs),
      vertexCount: this.verts.length / 10,
      indexCount: this.idxs.length,
    };
  }
}

class WaterMeshBuilder {
  private verts: number[] = [];
  private idxs: number[] = [];

  addQuad(
    v0: readonly [number, number, number],
    v1: readonly [number, number, number],
    v2: readonly [number, number, number],
    v3: readonly [number, number, number],
    n: readonly [number, number, number],
    uv0: readonly [number, number],
    uv1: readonly [number, number],
    uv2: readonly [number, number],
    uv3: readonly [number, number],
    isWaterfall: number,
  ) {
    const base = this.verts.length / 9;
    const pts = [v0, v1, v2, v3];
    const uvs = [uv0, uv1, uv2, uv3];
    for (let i = 0; i < 4; i += 1) {
      this.verts.push(
        pts[i][0], pts[i][1], pts[i][2],
        n[0], n[1], n[2],
        uvs[i][0], uvs[i][1],
        isWaterfall,
      );
    }
    this.idxs.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  build(): MeshBufferData {
    return {
      vertices: new Float32Array(this.verts),
      indices: new Uint32Array(this.idxs),
      vertexCount: this.verts.length / 9,
      indexCount: this.idxs.length,
    };
  }
}

function getBlockFaceTiles(type: BlockType): {
  top: TileIdValue;
  bottom: TileIdValue;
  side: TileIdValue;
} {
  switch (type) {
    case BlockType.GRASS:
      return { top: TileId.GRASS_TOP, bottom: TileId.DIRT, side: TileId.GRASS_SIDE };
    case BlockType.DIRT:
      return { top: TileId.DIRT, bottom: TileId.DIRT, side: TileId.DIRT };
    case BlockType.STONE:
      return { top: TileId.STONE, bottom: TileId.STONE, side: TileId.STONE };
    case BlockType.COBBLESTONE:
      return { top: TileId.COBBLESTONE, bottom: TileId.COBBLESTONE, side: TileId.COBBLESTONE };
    case BlockType.MOSSY_COBBLE:
      return { top: TileId.MOSSY_COBBLE, bottom: TileId.MOSSY_COBBLE, side: TileId.MOSSY_COBBLE };
    case BlockType.STONE_BRICKS:
      return { top: TileId.STONE_BRICKS, bottom: TileId.STONE_BRICKS, side: TileId.STONE_BRICKS };
    case BlockType.MOSSY_STONE_BRICKS:
      return {
        top: TileId.MOSSY_STONE_BRICKS,
        bottom: TileId.MOSSY_STONE_BRICKS,
        side: TileId.MOSSY_STONE_BRICKS,
      };
    case BlockType.CRACKED_STONE_BRICKS:
      return {
        top: TileId.CRACKED_STONE_BRICKS,
        bottom: TileId.CRACKED_STONE_BRICKS,
        side: TileId.CRACKED_STONE_BRICKS,
      };
    case BlockType.CHISELED_STONE_BRICKS:
      return {
        top: TileId.CHISELED_STONE_BRICKS,
        bottom: TileId.CHISELED_STONE_BRICKS,
        side: TileId.CHISELED_STONE_BRICKS,
      };
    case BlockType.MOSS_BLOCK:
      return { top: TileId.MOSS_BLOCK, bottom: TileId.MOSS_BLOCK, side: TileId.MOSS_BLOCK };
    case BlockType.CHERRY_LOG:
      return { top: TileId.CHERRY_LOG_TOP, bottom: TileId.CHERRY_LOG_TOP, side: TileId.CHERRY_LOG_SIDE };
    case BlockType.CHERRY_LEAVES:
      return { top: TileId.CHERRY_LEAVES, bottom: TileId.CHERRY_LEAVES, side: TileId.CHERRY_LEAVES };
    case BlockType.IRON_BLOCK:
      return { top: TileId.IRON_BLOCK, bottom: TileId.IRON_BLOCK, side: TileId.IRON_BLOCK };
    case BlockType.DEEPSLATE:
      return { top: TileId.DEEPSLATE, bottom: TileId.DEEPSLATE, side: TileId.DEEPSLATE };
    case BlockType.OBSIDIAN:
      return { top: TileId.OBSIDIAN, bottom: TileId.OBSIDIAN, side: TileId.OBSIDIAN };
    case BlockType.CHERRY_PLANKS:
      return { top: TileId.CHERRY_PLANKS, bottom: TileId.CHERRY_PLANKS, side: TileId.CHERRY_PLANKS };
    default:
      return { top: TileId.STONE, bottom: TileId.STONE, side: TileId.STONE };
  }
}

function isOpaqueSolid(t: BlockType | undefined): boolean {
  return (
    t !== undefined &&
    t !== BlockType.AIR &&
    t !== BlockType.CHERRY_LEAVES &&
    t !== BlockType.WATER
  );
}

function pseudoNoise(x: number, z: number): number {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

const AO_CURVE = [1.0, 0.78, 0.56, 0.36] as const;

export function buildCherryIslandGeometry(): IslandSceneGeometry {
  const blocks = new Map<string, BlockType>();
  const setBlock = (x: number, y: number, z: number, t: BlockType) => {
    if (t === BlockType.AIR) {
      blocks.delete(keyOf(x, y, z));
    } else {
      blocks.set(keyOf(x, y, z), t);
    }
  };
  const getBlock = (x: number, y: number, z: number): BlockType =>
    blocks.get(keyOf(x, y, z)) ?? BlockType.AIR;

  // ── 1. Sculpt Grand Asymmetric Cherry Grove Sanctuary Island (~23 x 19 top plateau) ──
  const topSurfaceY = new Map<string, number>();

  for (let x = -11; x <= 10; x += 1) {
    for (let z = -9; z <= 8; z += 1) {
      const nx = (x + 0.5) / 10.2;
      const nz = (z + 0.5) / 8.2;
      const angle = Math.atan2(nz, nx);
      const lobe =
        1.0 +
        0.14 * Math.sin(angle * 2.0 + 0.4) +
        0.10 * Math.cos(angle * 3.0 - 0.7) +
        0.06 * Math.sin(angle * 5.0 + 1.2);
      const distSq = (nx * nx + nz * nz) / (lobe * lobe);

      if (distSq > 1.0) continue;

      // Multi-tiered natural terrain terraces:
      //  - Western Cherry Grove Knoll (y = 1) where the Grand Cherry Tree grows
      //  - Back-right Mossy Spring Ridge (y = 1..2) where the Companion Cherry Tree & spring source sit
      //  - Central Shrine Plaza & front meadow (y = 0)
      const westKnoll = Math.hypot((x + 7.2) / 3.9, (z + 2.0) / 3.8);
      const backRightRidge = Math.hypot((x - 5.8) / 3.6, (z + 5.0) / 3.1);

      let surfY = 0;
      if (westKnoll < 1.0 && x <= -4) {
        surfY = 1;
      } else if (backRightRidge < 0.78 && x >= 4 && z <= -3) {
        surfY = 2;
      } else if (backRightRidge < 1.15 && x >= 3 && z <= -2) {
        surfY = 1;
      }
      topSurfaceY.set(`${x},${z}`, surfY);

      // Dramatic multi-spur floating island crag underside down to y = -10!
      const centerWeight = Math.max(0, 1 - distSq);
      const spurMain = Math.exp(-((x + 1.0) ** 2 + (z + 0.5) ** 2) / 28) * 6.5;
      const spurWest = Math.exp(-((x + 6.5) ** 2 + (z + 1.5) ** 2) / 14) * 4.2;
      const spurEast = Math.exp(-((x - 5.0) ** 2 + (z + 2.5) ** 2) / 15) * 3.8;
      const spurFront = Math.exp(-((x - 0.5) ** 2 + (z - 4.0) ** 2) / 10) * 2.4;
      const jagged = (pseudoNoise(x * 1.9, z * 2.1) - 0.5) * 2.2;
      const depth = Math.max(
        1,
        Math.round(1.0 + centerWeight * 2.6 + spurMain + spurWest + spurEast + spurFront + jagged),
      );

      for (let y = surfY; y >= surfY - depth; y -= 1) {
        const below = surfY - y;
        let type: BlockType;
        if (below === 0) {
          type =
            pseudoNoise(x * 4.1, z * 3.7) > 0.84 && Math.abs(x) > 3
              ? BlockType.MOSS_BLOCK
              : BlockType.GRASS;
        } else if (below === 1) {
          type = BlockType.DIRT;
        } else if (y <= -6) {
          type = pseudoNoise(x + y, z) > 0.3 ? BlockType.DEEPSLATE : BlockType.COBBLESTONE;
        } else if (below === 2 && pseudoNoise(x * 3, z * 2) > 0.58) {
          type = BlockType.MOSSY_COBBLE;
        } else if (pseudoNoise(x + y * 2, z - y) > 0.65) {
          type = BlockType.COBBLESTONE;
        } else {
          type = BlockType.STONE;
        }
        setBlock(x, y, z, type);
      }
    }
  }

  // ── 2. Multi-Tiered Spring Grotto, 2-Block Stream & Wide Cliff Waterfall (x = 4..6, z = -4..6) ──
  // Solid mossy stone grotto walls framing the spring source (zero floating blocks!)
  const grottoBlocks: readonly [number, number, number, BlockType][] = [
    [4, 0, -5, BlockType.MOSSY_COBBLE],
    [4, 1, -5, BlockType.MOSSY_COBBLE],
    [4, 2, -5, BlockType.STONE],
    [5, 0, -5, BlockType.STONE],
    [5, 1, -5, BlockType.MOSSY_COBBLE],
    [5, 2, -5, BlockType.MOSS_BLOCK],
    [6, 0, -4, BlockType.STONE],
    [6, 1, -4, BlockType.MOSSY_COBBLE],
    [6, 2, -4, BlockType.MOSS_BLOCK],
    [6, 1, -3, BlockType.MOSSY_COBBLE],
    [4, 1, -4, BlockType.MOSSY_COBBLE],
    [4, 2, -4, BlockType.MOSS_BLOCK],
    [3, 1, -3, BlockType.MOSSY_COBBLE],
    [7, 1, -3, BlockType.MOSSY_COBBLE],
    [7, 2, -3, BlockType.GRASS],
  ];
  for (const [gx, gy, gz, gt] of grottoBlocks) {
    setBlock(gx, gy, gz, gt);
  }

  // Upper spring basin (y = 1) at (5, 1, -4) and (5, 1, -3) cascading down to lower stream (y = 0)!
  const upperWaterCells: readonly [number, number][] = [
    [5, -4],
    [5, -3],
    [4, -3],
  ];
  for (const [wx, wz] of upperWaterCells) {
    setBlock(wx, 2, wz, BlockType.AIR);
    setBlock(wx, 0, wz, BlockType.MOSSY_COBBLE);
    setBlock(wx, 1, wz, BlockType.WATER);
  }

  // Wide lower turquoise stream (y = 0) winding from z = -2 to the front-right cliff edge z = 5!
  const lowerWaterCells: readonly [number, number][] = [
    [4, -2], [5, -2],
    [4, -1], [5, -1],
    [4, 0], [5, 0],
    [4, 1], [5, 1],
    [4, 2], [5, 2],
    [4, 3], [5, 3],
    [4, 4], [5, 4],
    [4, 5], [5, 5], // Wide 2-block waterfall cliff lip!
  ];
  for (const [wx, wz] of lowerWaterCells) {
    setBlock(wx, 1, wz, BlockType.AIR);
    setBlock(wx, 2, wz, BlockType.AIR);
    setBlock(wx, -1, wz, pseudoNoise(wx * 5, wz * 7) > 0.35 ? BlockType.MOSSY_COBBLE : BlockType.COBBLESTONE);
    if (getBlock(wx, -2, wz) === BlockType.AIR) {
      setBlock(wx, -2, wz, BlockType.STONE);
    }
    setBlock(wx, 0, wz, BlockType.WATER);
  }

  // Lush mossy banks containing the stream neatly on both sides
  const bankCells: readonly [number, number, BlockType][] = [
    [6, -2, BlockType.MOSS_BLOCK],
    [6, -1, BlockType.MOSSY_COBBLE],
    [6, 0, BlockType.GRASS],
    [6, 1, BlockType.MOSS_BLOCK],
    [6, 2, BlockType.GRASS],
    [6, 3, BlockType.MOSSY_COBBLE],
    [6, 4, BlockType.GRASS],
    [6, 5, BlockType.MOSSY_COBBLE],
    [3, 3, BlockType.MOSS_BLOCK],
    [3, 4, BlockType.GRASS],
    [3, 5, BlockType.MOSSY_COBBLE],
  ];
  for (const [bx, bz, bt] of bankCells) {
    setBlock(bx, 0, bz, bt);
    if (getBlock(bx, -1, bz) === BlockType.AIR) {
      setBlock(bx, -1, bz, BlockType.STONE);
    }
  }
  // Keep cliff airspace in front of the 2-block waterfall (x = 4..5, z = 6..7) completely open!
  for (let wx = 4; wx <= 5; wx += 1) {
    for (let wy = 2; wy >= -10; wy -= 1) {
      setBlock(wx, wy, 6, BlockType.AIR);
      setBlock(wx, wy, 7, BlockType.AIR);
    }
  }

  // ── 3. Central Beacon Shrine Dais + 3x3 Iron Pyramid (x = 0, z = 0) — 100% OPEN SKY ABOVE! ──
  const pickAltarBrick = (x: number, z: number): BlockType => {
    const r = pseudoNoise(x * 9.1 + 3.0, z * 5.7 - 1.0);
    if (r > 0.78) return BlockType.MOSSY_STONE_BRICKS;
    if (r < 0.16) return BlockType.CRACKED_STONE_BRICKS;
    return BlockType.STONE_BRICKS;
  };

  // Solid base courtyard under altar at y = 0
  for (let x = -3; x <= 3; x += 1) {
    for (let z = -3; z <= 3; z += 1) {
      if (Math.abs(x) === 3 && Math.abs(z) === 3) continue;
      if (getBlock(x, 0, z) === BlockType.WATER) continue;
      const isOuterRing = Math.abs(x) === 3 || Math.abs(z) === 3;
      if (isOuterRing) {
        setBlock(x, 0, z, pseudoNoise(x * 3, z * 4) > 0.55 ? BlockType.MOSSY_COBBLE : BlockType.GRASS);
      } else {
        setBlock(x, 0, z, pickAltarBrick(x, z));
      }
      if (getBlock(x, -1, z) === BlockType.AIR) {
        setBlock(x, -1, z, BlockType.STONE);
      }
    }
  }

  // Elevated 5x5 Altar Dais at y = 1 (front steps open for 3D Stone Brick Stairs!)
  for (let x = -2; x <= 2; x += 1) {
    for (let z = -2; z <= 2; z += 1) {
      const isCorner = Math.abs(x) === 2 && Math.abs(z) === 2;
      const isFrontStair = z === 2 && Math.abs(x) <= 1;
      if (isFrontStair) {
        setBlock(x, 1, z, BlockType.AIR);
      } else if (isCorner) {
        setBlock(x, 1, z, BlockType.CHISELED_STONE_BRICKS);
      } else {
        setBlock(x, 1, z, pickAltarBrick(x, z));
      }
    }
  }

  // 3x3 Tier-1 Iron Block Beacon Pyramid at y = 2
  for (let x = -1; x <= 1; x += 1) {
    for (let z = -1; z <= 1; z += 1) {
      setBlock(x, 2, z, BlockType.IRON_BLOCK);
    }
  }

  // Winding weathered stone path from front overlook up to the Beacon stairs & across toward campfire/bridge
  const pathBlocks: readonly [number, number, BlockType][] = [
    [-1, 3, BlockType.STONE_BRICKS],
    [0, 3, BlockType.MOSSY_STONE_BRICKS],
    [1, 3, BlockType.COBBLESTONE],
    [0, 4, BlockType.CRACKED_STONE_BRICKS],
    [-1, 4, BlockType.COBBLESTONE],
    [1, 4, BlockType.MOSSY_COBBLE],
    [0, 5, BlockType.STONE_BRICKS],
    [-1, 5, BlockType.MOSSY_COBBLE],
    [0, 6, BlockType.COBBLESTONE],
    // Side spur toward the campfire nook (-4, 3)
    [-2, 3, BlockType.COBBLESTONE],
    [-3, 3, BlockType.MOSSY_COBBLE],
    // Side spur toward the cherry bridge (3, 2)
    [3, 2, BlockType.STONE_BRICKS],
  ];
  for (const [px, pz, pt] of pathBlocks) {
    if (getBlock(px, 0, pz) !== BlockType.AIR && getBlock(px, 0, pz) !== BlockType.WATER) {
      setBlock(px, 0, pz, pt);
    }
  }

  // Chiseled lantern pillar beside the east cherry bridge entrance (clear of walkway!)
  setBlock(6, 1, 3, BlockType.CHISELED_STONE_BRICKS);

  // ── 4. TWO Lush 1.20 Cherry Blossom Trees Framing the Open Beacon Clearing! ──
  // Strict authentic Minecraft Beacon sky-clearance rule: NEVER place any trunk/leaf inside x in [-2..2], z in [-2..2]!
  const isBeaconClearance = (x: number, z: number): boolean =>
    x >= -2 && x <= 2 && z >= -2 && z <= 2;

  // 4a. Left GRAND Hero Cherry Blossom Tree (rooted on western knoll at x=-7, z=-2, y=2!)
  const leftTreeLogs: readonly [number, number, number][] = [
    [-7, 2, -2],
    [-7, 3, -2],
    [-7, 4, -2],
    [-7, 5, -2],
    // Graceful east diagonal overhanging bough (reaches x=-4, well clear of Beacon at x=0!)
    [-6, 5, -2],
    [-5, 6, -1],
    [-4, 7, -1],
    // Sweeping west crown bough
    [-8, 5, -2],
    [-9, 6, -2],
    [-9, 7, -3],
    // Tall north-west crown bough
    [-7, 6, -3],
    [-7, 7, -4],
    [-6, 8, -4],
  ];
  for (const [lx, ly, lz] of leftTreeLogs) {
    setBlock(lx, ly, lz, BlockType.CHERRY_LOG);
  }

  // 4b. Back-Right Companion Cherry Blossom Tree (rooted on eastern mossy ridge at x=6, z=-5, y=3!)
  const rightTreeLogs: readonly [number, number, number][] = [
    [6, 3, -5],
    [6, 4, -5],
    [6, 5, -5],
    // Forking graceful branches framing the waterfall source
    [5, 6, -5],
    [4, 7, -5],
    [7, 6, -5],
    [7, 7, -4],
    [6, 6, -6],
  ];
  for (const [lx, ly, lz] of rightTreeLogs) {
    setBlock(lx, ly, lz, BlockType.CHERRY_LOG);
  }

  interface CanopyCloud {
    cx: number;
    cy: number;
    cz: number;
    rx: number;
    ry: number;
    rz: number;
  }
  const clouds: CanopyCloud[] = [
    // Left Grand Cherry Tree — 3 lush tiered sakura blossom clouds (max x <= -3!)
    { cx: -4.8, cy: 8.2, cz: -0.9, rx: 2.35, ry: 1.55, rz: 2.35 },
    { cx: -8.8, cy: 8.4, cz: -2.2, rx: 2.65, ry: 1.65, rz: 2.45 },
    { cx: -6.8, cy: 9.5, cz: -3.4, rx: 2.85, ry: 1.65, rz: 2.55 },
    // Back-Right Companion Cherry Tree — 2 graceful sakura blossom clouds behind waterfall!
    { cx: 5.2, cy: 8.1, cz: -5.2, rx: 2.35, ry: 1.45, rz: 2.15 },
    { cx: 7.4, cy: 8.3, cz: -4.4, rx: 2.25, ry: 1.45, rz: 2.15 },
  ];

  let leafMinX = 999;
  let leafMaxX = -999;
  let leafMinY = 999;
  let leafMaxY = -999;
  let leafMinZ = 999;
  let leafMaxZ = -999;

  for (let x = -12; x <= 10; x += 1) {
    for (let y = 6; y <= 11; y += 1) {
      for (let z = -9; z <= 3; z += 1) {
        if (getBlock(x, y, z) !== BlockType.AIR) continue;
        // STRICT MINECRAFT BEACON SKY CLEARANCE (5x5 open column above Beacon!)
        if (isBeaconClearance(x, z)) continue;
        // Also keep x = -2 and x = 3 clear near z = 0 so the sky clearing reads super wide & majestic!
        if (x === -3 && z >= -1 && z <= 1 && y >= 10) continue;

        let inside = false;
        for (const cl of clouds) {
          const dx = (x - cl.cx) / cl.rx;
          const dy = (y - cl.cy) / cl.ry;
          const dz = (z - cl.cz) / cl.rz;
          const n = (pseudoNoise(x * 2.3 + y, z * 3.1 - y) - 0.5) * 0.24;
          if (dx * dx + dy * dy + dz * dz < 1.0 + n) {
            inside = true;
            break;
          }
        }
        if (inside) {
          setBlock(x, y, z, BlockType.CHERRY_LEAVES);
          if (x < leafMinX) leafMinX = x;
          if (x > leafMaxX) leafMaxX = x;
          if (y < leafMinY) leafMinY = y;
          if (y > leafMaxY) leafMaxY = y;
          if (z < leafMinZ) leafMinZ = z;
          if (z > leafMaxZ) leafMaxZ = z;
        }
      }
    }
  }

  // Iconic 1.20 Cherry Tree drooping blossom fringes around both trees (strictly outside Beacon clearance!)
  const droopingFringes: readonly [number, number, number][] = [
    // Left Grand Cherry Tree
    [-3, 7, 0], [-3, 6, 0],
    [-4, 6, 1], [-5, 6, 1],
    [-6, 6, 1],
    [-10, 7, -1], [-10, 6, -1],
    [-11, 7, -2], [-11, 6, -2],
    [-9, 6, -4], [-9, 5, -4],
    [-5, 7, -5], [-5, 6, -5],
    // Right Companion Cherry Tree
    [3, 7, -5], [3, 6, -5],
    [4, 6, -4],
    [8, 7, -3], [8, 6, -3],
    [9, 7, -4], [9, 6, -4],
  ];
  for (const [fx, fy, fz] of droopingFringes) {
    if (!isBeaconClearance(fx, fz) && getBlock(fx, fy, fz) === BlockType.AIR) {
      setBlock(fx, fy, fz, BlockType.CHERRY_LEAVES);
    }
  }

  // ── 5. Three Scenic Floating Archipelago Mini-Islets (Depth & Parallax!) ──
  const buildMiniIslet = (cx: number, cy: number, cz: number, radius: number) => {
    for (let dx = -radius; dx <= radius; dx += 1) {
      for (let dz = -radius; dz <= radius; dz += 1) {
        if (dx * dx + dz * dz > radius * radius + 0.45) continue;
        setBlock(cx + dx, cy, cz + dz, BlockType.GRASS);
        setBlock(cx + dx, cy - 1, cz + dz, BlockType.DIRT);
        if (dx * dx + dz * dz <= Math.max(0.5, radius - 0.5)) {
          setBlock(cx + dx, cy - 2, cz + dz, BlockType.MOSSY_COBBLE);
          if (dx === 0 && dz === 0) {
            setBlock(cx, cy - 3, cz, BlockType.DEEPSLATE);
            setBlock(cx, cy - 4, cz, BlockType.DEEPSLATE);
          }
        }
      }
    }
  };
  // Left-front floating mini-islet (will hold a cute Mojang Cherry Sapling!)
  buildMiniIslet(-13, -1, 4, 1);
  // Right-low floating mini-islet
  buildMiniIslet(11, -3, 1, 1);
  // Distant back-right high floating rock
  buildMiniIslet(11, 3, -11, 1);

  // ── 6. Build Culled Voxel Geometry with True Minecraft Smooth-Lighting Per-Vertex AO ──
  const opaque = new MeshBuilder();
  const cutout = new MeshBuilder();
  const translucent = new MeshBuilder();
  const water = new WaterMeshBuilder();

  const computeVertexAO = (
    bx: number,
    by: number,
    bz: number,
    nx: number,
    ny: number,
    nz: number,
    s1x: number,
    s1y: number,
    s1z: number,
    s2x: number,
    s2y: number,
    s2z: number,
  ): number => {
    const fx = bx + nx;
    const fy = by + ny;
    const fz = bz + nz;
    const side1 = isOpaqueSolid(getBlock(fx + s1x, fy + s1y, fz + s1z));
    const side2 = isOpaqueSolid(getBlock(fx + s2x, fy + s2y, fz + s2z));
    const corner = isOpaqueSolid(getBlock(fx + s1x + s2x, fy + s1y + s2y, fz + s1z + s2z));
    if (side1 && side2) return AO_CURVE[3];
    const occ = (side1 ? 1 : 0) + (side2 ? 1 : 0) + (corner ? 1 : 0);
    return AO_CURVE[occ];
  };

  // Anchor any leaf vertex touching a solid block (e.g. cherry log) so wind sway NEVER clips solid faces
  const leafVertFlag = (vx: number, vy: number, vz: number): number => {
    for (let dx = -1; dx <= 0; dx += 1) {
      for (let dy = -1; dy <= 0; dy += 1) {
        for (let dz = -1; dz <= 0; dz += 1) {
          if (isOpaqueSolid(getBlock(vx + dx, vy + dy, vz + dz))) {
            return VERT_FLAG_CUTOUT_STATIC;
          }
        }
      }
    }
    return VERT_FLAG_LEAVES;
  };

  for (const [key, type] of blocks.entries()) {
    if (type === BlockType.AIR || type === BlockType.WATER) continue;

    const [bx, by, bz] = key.split(',').map(Number);
    const isLeaf = type === BlockType.CHERRY_LEAVES;
    const builder = isLeaf ? cutout : opaque;
    const tiles = getBlockFaceTiles(type);

    const shouldDrawFace = (nx: number, ny: number, nz: number): boolean => {
      const nb = getBlock(bx + nx, by + ny, bz + nz);
      if (nb === BlockType.AIR || nb === BlockType.WATER) return true;
      if (isLeaf) {
        // Never draw coplanar leaf faces flush against adjacent leaves OR solid logs/blocks!
        return false;
      }
      return nb === BlockType.CHERRY_LEAVES;
    };

    const quadFlags = (
      v0: readonly [number, number, number],
      v1: readonly [number, number, number],
      v2: readonly [number, number, number],
      v3: readonly [number, number, number],
    ): number | readonly [number, number, number, number] =>
      isLeaf
        ? [
            leafVertFlag(v0[0], v0[1], v0[2]),
            leafVertFlag(v1[0], v1[1], v1[2]),
            leafVertFlag(v2[0], v2[1], v2[2]),
            leafVertFlag(v3[0], v3[1], v3[2]),
          ]
        : VERT_FLAG_SOLID;

    const x0 = bx;
    const x1 = bx + 1;
    const y0 = by;
    const y1 = by + 1;
    const z0 = bz;
    const z1 = bz + 1;

    if (shouldDrawFace(0, 1, 0)) {
      const ao: readonly [number, number, number, number] = isLeaf
        ? [0.96, 0.96, 0.96, 0.96]
        : [
            computeVertexAO(bx, by, bz, 0, 1, 0, -1, 0, 0, 0, 0, -1),
            computeVertexAO(bx, by, bz, 0, 1, 0, -1, 0, 0, 0, 0, 1),
            computeVertexAO(bx, by, bz, 0, 1, 0, 1, 0, 0, 0, 0, 1),
            computeVertexAO(bx, by, bz, 0, 1, 0, 1, 0, 0, 0, 0, -1),
          ];
      const v0: readonly [number, number, number] = [x0, y1, z0];
      const v1: readonly [number, number, number] = [x0, y1, z1];
      const v2: readonly [number, number, number] = [x1, y1, z1];
      const v3: readonly [number, number, number] = [x1, y1, z0];
      builder.addQuad(v0, v1, v2, v3, [0, 1, 0], tileUV(tiles.top), ao, quadFlags(v0, v1, v2, v3));
    }

    if (shouldDrawFace(0, -1, 0)) {
      const ao: readonly [number, number, number, number] = isLeaf
        ? [0.74, 0.74, 0.74, 0.74]
        : [
            computeVertexAO(bx, by, bz, 0, -1, 0, -1, 0, 0, 0, 0, 1),
            computeVertexAO(bx, by, bz, 0, -1, 0, -1, 0, 0, 0, 0, -1),
            computeVertexAO(bx, by, bz, 0, -1, 0, 1, 0, 0, 0, 0, -1),
            computeVertexAO(bx, by, bz, 0, -1, 0, 1, 0, 0, 0, 0, 1),
          ];
      const v0: readonly [number, number, number] = [x0, y0, z1];
      const v1: readonly [number, number, number] = [x0, y0, z0];
      const v2: readonly [number, number, number] = [x1, y0, z0];
      const v3: readonly [number, number, number] = [x1, y0, z1];
      builder.addQuad(v0, v1, v2, v3, [0, -1, 0], tileUV(tiles.bottom), ao, quadFlags(v0, v1, v2, v3));
    }

    if (shouldDrawFace(0, 0, 1)) {
      const ao: readonly [number, number, number, number] = isLeaf
        ? [0.9, 0.82, 0.82, 0.9]
        : [
            computeVertexAO(bx, by, bz, 0, 0, 1, -1, 0, 0, 0, 1, 0),
            computeVertexAO(bx, by, bz, 0, 0, 1, -1, 0, 0, 0, -1, 0),
            computeVertexAO(bx, by, bz, 0, 0, 1, 1, 0, 0, 0, -1, 0),
            computeVertexAO(bx, by, bz, 0, 0, 1, 1, 0, 0, 0, 1, 0),
          ];
      const v0: readonly [number, number, number] = [x0, y1, z1];
      const v1: readonly [number, number, number] = [x0, y0, z1];
      const v2: readonly [number, number, number] = [x1, y0, z1];
      const v3: readonly [number, number, number] = [x1, y1, z1];
      builder.addQuad(v0, v1, v2, v3, [0, 0, 1], tileUV(tiles.side), ao, quadFlags(v0, v1, v2, v3));
    }

    if (shouldDrawFace(0, 0, -1)) {
      const ao: readonly [number, number, number, number] = isLeaf
        ? [0.9, 0.82, 0.82, 0.9]
        : [
            computeVertexAO(bx, by, bz, 0, 0, -1, 1, 0, 0, 0, 1, 0),
            computeVertexAO(bx, by, bz, 0, 0, -1, 1, 0, 0, 0, -1, 0),
            computeVertexAO(bx, by, bz, 0, 0, -1, -1, 0, 0, 0, -1, 0),
            computeVertexAO(bx, by, bz, 0, 0, -1, -1, 0, 0, 0, 1, 0),
          ];
      const v0: readonly [number, number, number] = [x1, y1, z0];
      const v1: readonly [number, number, number] = [x1, y0, z0];
      const v2: readonly [number, number, number] = [x0, y0, z0];
      const v3: readonly [number, number, number] = [x0, y1, z0];
      builder.addQuad(v0, v1, v2, v3, [0, 0, -1], tileUV(tiles.side), ao, quadFlags(v0, v1, v2, v3));
    }

    if (shouldDrawFace(1, 0, 0)) {
      const ao: readonly [number, number, number, number] = isLeaf
        ? [0.9, 0.82, 0.82, 0.9]
        : [
            computeVertexAO(bx, by, bz, 1, 0, 0, 0, 0, 1, 0, 1, 0),
            computeVertexAO(bx, by, bz, 1, 0, 0, 0, 0, 1, 0, -1, 0),
            computeVertexAO(bx, by, bz, 1, 0, 0, 0, 0, -1, 0, -1, 0),
            computeVertexAO(bx, by, bz, 1, 0, 0, 0, 0, -1, 0, 1, 0),
          ];
      const v0: readonly [number, number, number] = [x1, y1, z1];
      const v1: readonly [number, number, number] = [x1, y0, z1];
      const v2: readonly [number, number, number] = [x1, y0, z0];
      const v3: readonly [number, number, number] = [x1, y1, z0];
      builder.addQuad(v0, v1, v2, v3, [1, 0, 0], tileUV(tiles.side), ao, quadFlags(v0, v1, v2, v3));
    }

    if (shouldDrawFace(-1, 0, 0)) {
      const ao: readonly [number, number, number, number] = isLeaf
        ? [0.9, 0.82, 0.82, 0.9]
        : [
            computeVertexAO(bx, by, bz, -1, 0, 0, 0, 0, -1, 0, 1, 0),
            computeVertexAO(bx, by, bz, -1, 0, 0, 0, 0, -1, 0, -1, 0),
            computeVertexAO(bx, by, bz, -1, 0, 0, 0, 0, 1, 0, -1, 0),
            computeVertexAO(bx, by, bz, -1, 0, 0, 0, 0, 1, 0, 1, 0),
          ];
      const v0: readonly [number, number, number] = [x0, y1, z0];
      const v1: readonly [number, number, number] = [x0, y0, z0];
      const v2: readonly [number, number, number] = [x0, y0, z1];
      const v3: readonly [number, number, number] = [x0, y1, z1];
      builder.addQuad(v0, v1, v2, v3, [-1, 0, 0], tileUV(tiles.side), ao, quadFlags(v0, v1, v2, v3));
    }
  }

  // ── 7. Authentic Non-Cube Vanilla Minecraft Models (zero coplanar / overlapping faces!) ──
  const px = 1 / 16;

  // 7a. Stone Brick Stairs leading up the front of the Beacon Altar (z = 2, x = -1, 0, 1)
  // Emit ONLY exposed treads (+Y) and risers (+Z) so zero faces Z-fight with altar, corners, or courtyard!
  const stairLowTreadUV = subTileUV(TileId.STONE_BRICKS, 0, 8, 16, 16);
  const stairHighTreadUV = subTileUV(TileId.STONE_BRICKS, 0, 0, 16, 8);
  const stairLowRiserUV = subTileUV(TileId.STONE_BRICKS, 0, 8, 16, 16);
  const stairHighRiserUV = subTileUV(TileId.STONE_BRICKS, 0, 0, 16, 8);
  const stairLowAo: readonly [number, number, number, number] = [0.84, 0.92, 0.92, 0.84];
  const stairHighAo: readonly [number, number, number, number] = [0.92, 0.96, 0.96, 0.92];
  for (let sx = -1; sx <= 1; sx += 1) {
    // Lower tread (+Y: y=1.5, z=2.5..3.0)
    opaque.addQuad([sx, 1.5, 2.5], [sx, 1.5, 3.0], [sx + 1, 1.5, 3.0], [sx + 1, 1.5, 2.5], [0, 1, 0], stairLowTreadUV, stairLowAo, VERT_FLAG_SOLID);
    // Lower riser (+Z: z=3.0, y=1.0..1.5)
    opaque.addQuad([sx, 1.5, 3.0], [sx, 1.0, 3.0], [sx + 1, 1.0, 3.0], [sx + 1, 1.5, 3.0], [0, 0, 1], stairLowRiserUV, [0.92, 0.80, 0.80, 0.92], VERT_FLAG_SOLID);
    // Upper tread (+Y: y=2.0, z=2.0..2.5)
    opaque.addQuad([sx, 2.0, 2.0], [sx, 2.0, 2.5], [sx + 1, 2.0, 2.5], [sx + 1, 2.0, 2.0], [0, 1, 0], stairHighTreadUV, stairHighAo, VERT_FLAG_SOLID);
    // Upper riser (+Z: z=2.5, y=1.5..2.0)
    opaque.addQuad([sx, 2.0, 2.5], [sx, 1.5, 2.5], [sx + 1, 1.5, 2.5], [sx + 1, 2.0, 2.5], [0, 0, 1], stairHighRiserUV, [0.95, 0.84, 0.84, 0.95], VERT_FLAG_SOLID);
  }

  // 7b. Cute Cherry Wood Plank Footbridge spanning the turquoise stream at z = 2 (x = 4..5)!
  const cherryPlankTiles = {
    top: TileId.CHERRY_PLANKS,
    bottom: TileId.CHERRY_PLANKS,
    side: TileId.CHERRY_PLANKS,
  };
  // Raised 8mm above banks & kept strictly z < 2.98 so it NEVER collides with (6, 1, 3) lantern pillar!
  opaque.addBox(3.92, 1.008, 1.94, 6.08, 1.32, 2.98, cherryPlankTiles, 0.92, VERT_FLAG_SOLID, subTileUV(TileId.CHERRY_PLANKS, 0, 0, 16, 5));
  // Cute Cherry Wood fence posts sitting cleanly atop the deck (zero coplanar bottom or rail collision!)
  const postXs: readonly [number, number][] = [[4.26, 4.46], [5.54, 5.74]];
  const postZs: readonly [number, number][] = [[1.96, 2.10], [2.82, 2.96]];
  for (const [px0, px1] of postXs) {
    for (const [pz0, pz1] of postZs) {
      opaque.addBox(px0, 1.324, pz0, px1, 2.04, pz1, cherryPlankTiles, 0.9, VERT_FLAG_SOLID, subTileUV(TileId.CHERRY_PLANKS, 0, 0, 4, 12), { bottom: false });
    }
  }
  // Horizontal cherry bridge railings split cleanly between posts (zero box intersection!)
  const railSpans: readonly [number, number][] = [[3.96, 4.256], [4.464, 5.536], [5.744, 5.99]];
  const railZs: readonly [number, number][] = [[1.99, 2.07], [2.85, 2.93]];
  for (const [rz0, rz1] of railZs) {
    for (const [rx0, rx1] of railSpans) {
      opaque.addBox(rx0, 1.76, rz0, rx1, 1.92, rz1, cherryPlankTiles, 0.94, VERT_FLAG_SOLID, subTileUV(TileId.CHERRY_PLANKS, 0, 0, 16, 3));
    }
  }

  // 7c. Cozy Minecraft Campfire Nook on the front-left meadow (-5, 1, 3) + Cherry Plank bench!
  const cfX = -5;
  const cfY = 1.006;
  const cfZ = 3;
  const campfireCenter: readonly [number, number, number] = [cfX + 0.5, cfY + 0.45, cfZ + 0.5];
  const logSideUV = subTileUV(TileId.CAMPFIRE_LOG, 0, 0, 16, 4);
  const logEndUV = subTileUV(TileId.CAMPFIRE_LOG, 0, 4, 4, 8);
  const emberBedUV = subTileUV(TileId.CAMPFIRE_LOG_LIT, 0, 4, 16, 16);
  // Glowing coal/ash center bed strictly nested inside the 4 logs (zero overlap!)
  opaque.addBoxUV(
    cfX + 5.05 * px, cfY, cfZ + 5.05 * px,
    cfX + 10.95 * px, cfY + 2 * px, cfZ + 10.95 * px,
    { top: emberBedUV, bottom: emberBedUV, side: emberBedUV },
    1.0,
    VERT_FLAG_LANTERN,
    { bottom: false },
  );
  // 4 criss-crossed vanilla Campfire Logs stacked cleanly with zero intersecting geometry!
  opaque.addBoxUV(cfX, cfY, cfZ + 1 * px, cfX + 1, cfY + 3.5 * px, cfZ + 5 * px, { top: logSideUV, bottom: logSideUV, side: logEndUV }, 0.9, VERT_FLAG_SOLID, { bottom: false });
  opaque.addBoxUV(cfX, cfY, cfZ + 11 * px, cfX + 1, cfY + 3.5 * px, cfZ + 15 * px, { top: logSideUV, bottom: logSideUV, side: logEndUV }, 0.9, VERT_FLAG_SOLID, { bottom: false });
  opaque.addBoxUV(cfX + 1 * px, cfY + 3.56 * px, cfZ, cfX + 5 * px, cfY + 7 * px, cfZ + 1, { top: logSideUV, bottom: logSideUV, side: logSideUV }, 0.92);
  opaque.addBoxUV(cfX + 11 * px, cfY + 3.56 * px, cfZ, cfX + 15 * px, cfY + 7 * px, cfZ + 1, { top: logSideUV, bottom: logSideUV, side: logSideUV }, 0.92);
  // Official vanilla crossed Campfire Flame cards!
  const fireUV = tileUV(TileId.CAMPFIRE_FIRE);
  cutout.addCrossCard(cfX, cfY + 2.1 * px, cfZ, fireUV, fireUV, VERT_FLAG_LANTERN, 0.16, 0.88, 1.0, false);
  // Cute Cherry Plank bench beside the campfire (strictly clear of (-7,1,1) knoll at z=2.0 and grass top y=1.0!)
  opaque.addBox(-6.88, 1.008, 2.08, -6.22, 1.44, 3.92, cherryPlankTiles, 0.9, VERT_FLAG_SOLID, subTileUV(TileId.CHERRY_PLANKS, 0, 0, 16, 7), { bottom: false });

  // 7d. Authentic 3-Part Minecraft Beacon at (0, 3, 0)
  const beaconCenter: readonly [number, number, number] = [0.5, 3.5, 0.5];
  opaque.addBox(
    0.12, 3.008, 0.12,
    0.88, 3.20, 0.88,
    { top: TileId.OBSIDIAN, bottom: TileId.OBSIDIAN, side: TileId.OBSIDIAN },
    0.92,
    VERT_FLAG_SOLID,
    undefined,
    { bottom: false },
  );
  opaque.addBox(
    0.22, 3.21, 0.22,
    0.78, 3.78, 0.78,
    { top: TileId.BEACON_CORE, bottom: TileId.BEACON_CORE, side: TileId.BEACON_CORE },
    1.0,
    VERT_FLAG_BEACON_CORE,
  );
  translucent.addBox(
    0.003, 3.005, 0.003,
    0.997, 3.997, 0.997,
    { top: TileId.BEACON_GLASS, bottom: TileId.BEACON_GLASS, side: TileId.BEACON_GLASS },
    1.0,
    VERT_FLAG_BEACON_GLASS,
    undefined,
    { bottom: false },
  );

  // 7e. Exact Official Mojang Sub-Voxel Lanterns (using exact lantern.png & chain.png UVs!)
  const lanternSideUV = subTileUV(TileId.LANTERN, 0, 2, 6, 9);
  const lanternTopUV = subTileUV(TileId.LANTERN, 0, 9, 6, 15);
  const lanternCapSideUV = subTileUV(TileId.LANTERN, 1, 0, 5, 2);
  const chainA = subTileUV(TileId.CHAIN, 0, 0, 3, 16);
  const chainB = subTileUV(TileId.CHAIN, 3, 0, 6, 16);

  const addMinecraftLantern = (bx: number, by: number, bz: number, hanging: boolean): readonly [number, number, number] => {
    const baseY = hanging ? by + 1 * px : by + 0.005;
    // Exact 6x7x6 px lantern cage
    opaque.addBoxUV(
      bx + 5 * px, baseY, bz + 5 * px,
      bx + 11 * px, baseY + 7 * px, bz + 11 * px,
      { top: lanternTopUV, bottom: lanternTopUV, side: lanternSideUV },
      1.0,
      VERT_FLAG_LANTERN,
      hanging ? undefined : { bottom: false },
    );
    // Exact 4x2x4 px upper iron cap (cleanly above cage top, zero coplanar face!)
    opaque.addBoxUV(
      bx + 6 * px, baseY + 7 * px + 0.003, bz + 6 * px,
      bx + 10 * px, baseY + 9 * px, bz + 10 * px,
      { top: lanternTopUV, bottom: lanternTopUV, side: lanternCapSideUV },
      0.95,
      VERT_FLAG_SOLID,
      { bottom: false },
    );
    if (hanging) {
      // Exact 3x16 crossed Mojang iron chain starting strictly above the iron cap!
      const chainStart = baseY + 9 * px + 0.004;
      cutout.addCrossCard(
        bx,
        chainStart,
        bz,
        subTileUV(TileId.CHAIN, 0, 0, 3, 6),
        subTileUV(TileId.CHAIN, 3, 0, 6, 6),
        VERT_FLAG_CUTOUT_STATIC,
        6.5 * px,
        by + 1.0 - chainStart,
        0.9,
        false,
      );
      cutout.addCrossCard(bx, by + 1.0, bz, chainA, chainB, VERT_FLAG_CUTOUT_STATIC, 6.5 * px, 0.992, 0.9, false);
    }
    return [bx + 0.5, baseY + 0.25, bz + 0.5];
  };

  const lanternLights: [number, number, number][] = [
    // 1. Hanging beneath the Grand Left Cherry Bough at (-5, 6, -1) -> chain y=5, lantern y=4!
    [...addMinecraftLantern(-5, 4, -1, true)],
    // 2. Front-Left Chiseled Altar Corner
    [...addMinecraftLantern(-2, 2, 2, false)],
    // 3. Front-Right Chiseled Altar Corner
    [...addMinecraftLantern(2, 2, 2, false)],
    // 4. Back-Left Chiseled Altar Corner
    [...addMinecraftLantern(-2, 2, -2, false)],
    // 5. East Cherry Bridge Chiseled Pillar Lantern (lighting stream, bridge & waterfall!)
    [...addMinecraftLantern(6, 2, 3, false)],
    // 6. Cozy Meadow Campfire warm orange light source!
    [...campfireCenter],
  ];

  // 7f. Lush Ground Details: Real Mojang Pink Petals, Short Grass, Oxeye Daisies & Alliums!
  const petalUV = tileUV(TileId.PINK_PETALS);
  const grassUV = tileUV(TileId.SHORT_GRASS);
  const daisyUV = tileUV(TileId.OXEYE_DAISY);
  const alliumUV = tileUV(TileId.ALLIUM);

  for (let x = -11; x <= 10; x += 1) {
    for (let z = -9; z <= 8; z += 1) {
      const sy = topSurfaceY.get(`${x},${z}`);
      if (sy === undefined) continue;
      const topB = getBlock(x, sy, z);
      if (topB !== BlockType.GRASS && topB !== BlockType.MOSS_BLOCK) continue;
      if (getBlock(x, sy + 1, z) !== BlockType.AIR) continue;
      // Keep altar, campfire, bridge & bench clear
      if (Math.abs(x) <= 2 && Math.abs(z) <= 2) continue;
      if (x >= -7 && x <= -4 && z >= 2 && z <= 4) continue;
      if (x >= 3 && x <= 6 && z === 2) continue;

      const r = pseudoNoise(x * 7.3 + 1.1, z * 11.7 - 2.3);
      const nearLeftTree = Math.hypot(x + 6.8, z + 2.0) < 5.6;
      const nearRightTree = Math.hypot(x - 5.8, z + 5.0) < 4.2;

      if ((nearLeftTree || nearRightTree) && r > 0.36) {
        // Real Mojang 1.20 Pink Petals ground carpet (static flat carpet, zero terrace clipping!)
        const py = sy + 1.022;
        cutout.addQuad(
          [x + 0.06, py, z + 0.06],
          [x + 0.06, py, z + 0.94],
          [x + 0.94, py, z + 0.94],
          [x + 0.94, py, z + 0.06],
          [0, 1, 0],
          petalUV,
          [0.95, 0.95, 0.95, 0.95],
          VERT_FLAG_CUTOUT_STATIC,
        );
      } else if (r > 0.88) {
        cutout.addCrossCard(x, sy + 1, z, alliumUV, alliumUV, VERT_FLAG_FOLIAGE, 0.18, 0.82, 0.95);
      } else if (r > 0.80) {
        cutout.addCrossCard(x, sy + 1, z, daisyUV, daisyUV, VERT_FLAG_FOLIAGE, 0.2, 0.72, 0.95);
      } else if (r < 0.30) {
        cutout.addCrossCard(x, sy + 1, z, grassUV, grassUV, VERT_FLAG_FOLIAGE, 0.14, 0.78, 0.92);
      }
    }
  }

  // Cute real Mojang Cherry Sapling + pink petals on the left-front floating companion islet!
  const saplingUV = tileUV(TileId.CHERRY_SAPLING);
  cutout.addCrossCard(-13, 0, 4, saplingUV, saplingUV, VERT_FLAG_FOLIAGE, 0.14, 0.95, 0.96);

  // 7g. Hanging Real Mojang Glow-Berry Cave Vines beneath the floating island rim!
  const vineUV = tileUV(TileId.MOSS_VINE);
  const vineSpots: readonly [number, number, number][] = [
    [-8, -2, 3], [-8, -3, 3],
    [-5, -3, 6], [-5, -4, 6],
    [-2, -4, 6],
    [2, -3, 6], [2, -4, 6],
    [7, -2, 3], [7, -3, 3],
    [-10, -2, -2], [-10, -3, -2],
    [1, -6, 3],
    [-13, -3, 5],
  ];
  for (const [vx, vy, vz] of vineSpots) {
    if (getBlock(vx, vy, vz) === BlockType.AIR) {
      cutout.addCrossCard(vx, vy, vz, vineUV, vineUV, VERT_FLAG_FOLIAGE, 0.16, 1.0, 0.88);
    }
  }

  // ── 8. Animated Shader Water Surface + Mini-Cascade + Wide 2-Block Cliff Waterfall ──
  const UPPER_WATER_Y = 1.86;
  const LOWER_WATER_Y = 0.86;

  for (const [wx, wz] of upperWaterCells) {
    water.addQuad(
      [wx, UPPER_WATER_Y, wz],
      [wx, UPPER_WATER_Y, wz + 1],
      [wx + 1, UPPER_WATER_Y, wz + 1],
      [wx + 1, UPPER_WATER_Y, wz],
      [0, 1, 0],
      [wx, wz], [wx, wz + 1], [wx + 1, wz + 1], [wx + 1, wz],
      0.0,
    );
  }
  // Mini 1-block cascade stepping down from upper spring (z=-1.96, y=1.86) to lower stream (y=0.865)
  water.addQuad(
    [4.02, UPPER_WATER_Y, -1.96],
    [4.02, LOWER_WATER_Y + 0.005, -1.86],
    [5.98, LOWER_WATER_Y + 0.005, -1.86],
    [5.98, UPPER_WATER_Y, -1.96],
    [0, 0.3, 0.95],
    [0, 0], [0, 1.4], [2, 1.4], [2, 0],
    1.0,
  );

  for (const [wx, wz] of lowerWaterCells) {
    const zEnd = wz === 5 ? wz + 0.98 : wz + 1;
    water.addQuad(
      [wx, LOWER_WATER_Y, wz],
      [wx, LOWER_WATER_Y, zEnd],
      [wx + 1, LOWER_WATER_Y, zEnd],
      [wx + 1, LOWER_WATER_Y, wz],
      [0, 1, 0],
      [wx, wz], [wx, zEnd], [wx + 1, zEnd], [wx + 1, wz],
      0.0,
    );
  }

  // Wide 2-Block Cascading Cliff Waterfall pouring off (x = 4..6, z = 6) into starry mist!
  const wfX0 = 4.04;
  const wfX1 = 5.96;
  const wfZ = 6.04;
  const wfTopY = LOWER_WATER_Y;
  const wfBotY = -11.5;

  water.addQuad(
    [wfX0, wfTopY, 5.98],
    [wfX0, wfTopY - 0.2, wfZ + 0.08],
    [wfX1, wfTopY - 0.2, wfZ + 0.08],
    [wfX1, wfTopY, 5.98],
    [0, 0.65, 0.76],
    [0, 0], [0, 0.28], [1, 0.28], [1, 0],
    1.0,
  );

  const wfSegments = 14;
  for (let s = 0; s < wfSegments; s += 1) {
    const t0 = s / wfSegments;
    const t1 = (s + 1) / wfSegments;
    const yTop = wfTopY - 0.2 + (wfBotY - (wfTopY - 0.2)) * t0;
    const yBot = wfTopY - 0.2 + (wfBotY - (wfTopY - 0.2)) * t1;
    const zTop = wfZ + 0.08 + Math.sin(t0 * 1.1) * 0.14;
    const zBot = wfZ + 0.08 + Math.sin(t1 * 1.1) * 0.14;

    // Front (+Z)
    water.addQuad(
      [wfX0, yTop, zTop], [wfX0, yBot, zBot], [wfX1, yBot, zBot], [wfX1, yTop, zTop],
      [0, 0, 1],
      [0, t0 * 10], [0, t1 * 10], [1, t1 * 10], [1, t0 * 10],
      1.0,
    );
    // Side walls (+X and -X) kept strictly >= 6.01 so they NEVER intersect the stone cliff at z = 6.0!
    const backZTop = Math.max(6.01, zTop - 0.16);
    const backZBot = Math.max(6.01, zBot - 0.16);
    water.addQuad(
      [wfX1, yTop, zTop], [wfX1, yBot, zBot], [wfX1, yBot, backZBot], [wfX1, yTop, backZTop],
      [1, 0, 0],
      [0, t0 * 10], [0, t1 * 10], [0.4, t1 * 10], [0.4, t0 * 10],
      1.0,
    );
    water.addQuad(
      [wfX0, yTop, backZTop], [wfX0, yBot, backZBot], [wfX0, yBot, zBot], [wfX0, yTop, zTop],
      [-1, 0, 0],
      [0, t0 * 10], [0, t1 * 10], [0.4, t1 * 10], [0.4, t0 * 10],
      1.0,
    );
  }

  return {
    opaque: opaque.build(),
    cutout: cutout.build(),
    translucent: translucent.build(),
    water: water.build(),
    lanternLights,
    campfirePos: campfireCenter,
    beaconPos: beaconCenter,
    cherryCanopyBounds: {
      minX: leafMinX,
      maxX: leafMaxX + 1,
      minY: leafMinY,
      maxY: leafMaxY + 1,
      minZ: leafMinZ,
      maxZ: leafMaxZ + 1,
    },
    waterfallOrigin: [5.0, LOWER_WATER_Y, 6.1],
  };
}
