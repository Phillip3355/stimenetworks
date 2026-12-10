export const ASCII_CHARSETS = {
  /** Authoritative Mercury 2 density-ordered ramp (Section 9.2). */
  sculptural: ' .,:;i!lI+*?xX#%&@',
  /** Lighter editorial ramp for subtle secondary illustrations. */
  minimal: ' .,:;i!+*?xX#%',
  /** Crisp structural ramp for architectural & voxel forms. */
  architectural: ' .,:;i!lI+*?xX#%&@',
};

/**
 * Palette triples (normalized RGB 0..1) aligned to StimeMC signature tokens:
 * - baseTint: warm cream ink (#FAF8F0)
 * - accentTint: cyan (#18C4C3)
 * - indigoTint slot: emerald (#4ADE80) — zero off-theme purple!
 * - orangeTint: warm orange-gold (#F0783D / #F3C719)
 */
export const ASCII_PALETTES = {
  dark: {
    baseTint: [0.96, 0.96, 0.96], // #F5F5F5 pure crisp white ink on #000000
    accentTint: [0.094, 0.769, 0.765], // #18C4C3 (S cyan)
    indigoTint: [0.29, 0.871, 0.502], // #4ADE80 (S emerald)
    orangeTint: [0.941, 0.471, 0.239], // #F0783D (subtle C orange glint)
    mode: 'dark',
  },
  light: {
    baseTint: [0.96, 0.96, 0.96], // #F5F5F5 crisp ink on #000000 surface
    accentTint: [0.094, 0.769, 0.765], // #18C4C3 (S cyan)
    indigoTint: [0.29, 0.871, 0.502], // #4ADE80 (S emerald)
    orangeTint: [0.941, 0.471, 0.239], // #F0783D (subtle C orange glint)
    mode: 'dark',
  },
};

export const ASCII_PRESETS = {
  hero: {
    charset: ASCII_CHARSETS.sculptural,
    fontSize: 9,
    density: 'auto',
    brightness: 1.0,
    speed: 1.0,
    scene: 'hero-morph',
    palette: 'dark',
    accentTint: ASCII_PALETTES.dark.accentTint,
    baseTint: ASCII_PALETTES.dark.baseTint,
    indigoTint: ASCII_PALETTES.dark.indigoTint,
    orangeTint: ASCII_PALETTES.dark.orangeTint,
    safeZone: 'none',
    interactive: true,
    scrollLinked: true,
  },
  section: {
    charset: ASCII_CHARSETS.sculptural,
    fontSize: 8.5,
    density: 'medium',
    brightness: 0.92,
    speed: 1.0,
    scene: 'wave',
    palette: 'dark',
    accentTint: ASCII_PALETTES.dark.accentTint,
    baseTint: ASCII_PALETTES.dark.baseTint,
    indigoTint: ASCII_PALETTES.dark.indigoTint,
    orangeTint: ASCII_PALETTES.dark.orangeTint,
    safeZone: 'none',
    interactive: false,
    scrollLinked: false,
  },
  ambient: {
    charset: ASCII_CHARSETS.architectural,
    fontSize: 9,
    density: 'low',
    brightness: 0.82,
    speed: 1.0,
    scene: 'voxel',
    palette: 'dark',
    accentTint: ASCII_PALETTES.dark.accentTint,
    baseTint: ASCII_PALETTES.dark.baseTint,
    indigoTint: ASCII_PALETTES.dark.indigoTint,
    orangeTint: ASCII_PALETTES.dark.orangeTint,
    safeZone: 'left',
    interactive: false,
    scrollLinked: false,
  },
  editorialLight: {
    charset: ASCII_CHARSETS.sculptural,
    fontSize: 8.5,
    density: 'medium',
    brightness: 0.96,
    speed: 1.0,
    scene: 'voxel',
    palette: 'light',
    accentTint: ASCII_PALETTES.light.accentTint,
    baseTint: ASCII_PALETTES.light.baseTint,
    indigoTint: ASCII_PALETTES.light.indigoTint,
    orangeTint: ASCII_PALETTES.light.orangeTint,
    safeZone: 'none',
    interactive: false,
    scrollLinked: false,
  },
  closingDark: {
    charset: ASCII_CHARSETS.sculptural,
    fontSize: 8.5,
    density: 'medium',
    brightness: 0.94,
    speed: 1.0,
    scene: 'emblem',
    palette: 'dark',
    accentTint: ASCII_PALETTES.dark.accentTint,
    baseTint: ASCII_PALETTES.dark.baseTint,
    indigoTint: ASCII_PALETTES.dark.indigoTint,
    orangeTint: ASCII_PALETTES.dark.orangeTint,
    safeZone: 'none',
    interactive: false,
    scrollLinked: false,
  },
};

export const SCENE_COUNT = 6;

/**
 * Hero morphing sequence: starts on Minecraft Block Totem (5 = blocks),
 * transitions to Terraced Voxel Terrain (3 = voxel), and weaves MC forms
 * across 50% of the cycle alongside spherical/wave/toroid/emblem geometries.
 */
export const HERO_MORPH_SEQUENCE = [5, 3, 0, 5, 1, 3, 4, 2];

/**
 * Full spatial rotation period in seconds (exact wall-clock timing, 1:1 speed).
 */
export const ROTATION_PERIOD_SECONDS = 22.0;

/**
 * Computes an aspect-correct monospace ASCII grid (cellW ≈ 0.6 * fontSize,
 * cellH ≈ 1.05 * fontSize) with DPR capped at 1.5 (1.25 on mobile/low-power).
 */
export function computeAdaptiveGrid(hints, options) {
  const width = Math.max(1, Math.round(hints.width));
  const height = Math.max(1, Math.round(hints.height));
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const cores = hints.hardwareConcurrency ?? 4;
  const memory = hints.deviceMemory ?? 4;
  const lowPower = cores <= 2 || memory <= 2;
  const step = Math.max(0, Math.min(2, hints.qualityStep ?? 0));

  let densityScale = 1;
  if (options.density === 'low') densityScale = 1.24;
  else if (options.density === 'medium') densityScale = 1.06;
  else if (options.density === 'high') densityScale = 0.92;
  else {
    densityScale = isMobile ? 1.12 : isTablet ? 1.04 : 1.0;
    if (lowPower) densityScale *= 1.18;
  }

  const baseFont = isMobile
    ? Math.max(6, Math.min(7.5, (options.fontSize ?? 9) * 0.78))
    : Math.max(7.5, Math.min(11, options.fontSize ?? 9));

  const stepScale = step === 0 ? 1 : step === 1 ? 1.2 : 1.44;
  const effectiveFont = baseFont * densityScale * stepScale;
  const cellHeight = Math.max(7, Math.min(22, Math.round(effectiveFont * 1.05)));
  const cellWidth = Math.max(4, Math.round(effectiveFont * 0.6));

  const maxCols = isMobile ? 84 : isTablet ? 132 : 188;
  const maxRows = isMobile ? 54 : isTablet ? 82 : 112;
  const cols = Math.max(24, Math.min(maxCols, Math.ceil(width / cellWidth)));
  const rows = Math.max(16, Math.min(maxRows, Math.ceil(height / cellHeight)));

  const rawDpr = hints.devicePixelRatio ?? 1;
  const maxDpr = isMobile || lowPower || step >= 1 ? 1.25 : 1.5;
  const dpr = Math.max(1, Math.min(maxDpr, rawDpr));

  return {
    cols,
    rows,
    cellWidth,
    cellHeight,
    dpr,
    qualityScale: 1 / stepScale,
  };
}

export function getSceneIndex(scene) {
  switch (scene) {
    case 'horizon':
      return 0;
    case 'wave':
      return 1;
    case 'planet':
      return 2;
    case 'voxel':
      return 3;
    case 'emblem':
      return 4;
    case 'blocks':
      return 5;
    case 'hero-morph':
    default:
      return -1;
  }
}

/**
 * Continuous morphing schedule:
 * - Hold duration: 4.8s
 * - Smooth geometric morph duration: 2.7s
 * - Cycle total: 7.5s, quintic smoothstep (continuous 1st & 2nd derivatives)
 */
export function computeMorphPhase(elapsedSeconds, scene, scrollProgress = 0) {
  const fixed = getSceneIndex(scene);
  if (fixed >= 0) {
    return { fromScene: fixed, toScene: fixed, blend: 0, dissolve: 0 };
  }

  const cycleDuration = 7.5;
  const holdDuration = 4.8;
  const morphStart = holdDuration / cycleDuration;
  const sequenceLength = HERO_MORPH_SEQUENCE.length;
  const scrollAdvance = Math.max(0, Math.min(1.6, scrollProgress * 1.1));
  const rawPhase = elapsedSeconds / cycleDuration + scrollAdvance;
  const wrapped = ((rawPhase % sequenceLength) + sequenceLength) % sequenceLength;
  const slot = Math.floor(wrapped);
  const nextSlot = (slot + 1) % sequenceLength;
  const fromScene = HERO_MORPH_SEQUENCE[slot];
  const toScene = HERO_MORPH_SEQUENCE[nextSlot];
  const local = wrapped - slot;

  if (local <= morphStart) {
    return { fromScene, toScene, blend: 0, dissolve: 0 };
  }

  const t = (local - morphStart) / (1 - morphStart);
  // Quintic smoothstep: C2 continuous, calm acceleration & settling
  const blend = t * t * t * (t * (t * 6 - 15) + 10);
  const dissolve = Math.sin(blend * Math.PI);
  return { fromScene, toScene, blend, dissolve };
}

export function safeZoneIndex(zone) {
  switch (zone) {
    case 'left':
      return 1;
    case 'center':
      return 2;
    case 'right':
      return 3;
    case 'none':
    default:
      return 0;
  }
}
