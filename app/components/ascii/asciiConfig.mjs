export const ASCII_CHARSETS = {
  /** Sculptural density ramp balancing fine stipple, slashes, and structural symbols. */
  sculptural: ' .,:;-~=/+*#%@',
  /** Lighter atmospheric ramp for background accents behind body content. */
  minimal: ' ·.:-=+*#',
  /** Crisp architectural ramp emphasizing geometric contours. */
  architectural: ' .,:;|/+*#%@',
};

export const ASCII_PRESETS = {
  hero: {
    charset: ASCII_CHARSETS.sculptural,
    fontSize: 13,
    density: 'auto',
    brightness: 1.0,
    speed: 1.0,
    scene: 'hero-morph',
    accentTint: [0.46, 0.92, 0.84],
    baseTint: [0.92, 0.95, 0.98],
    safeZone: 'left',
    interactive: true,
    scrollLinked: true,
  },
  section: {
    charset: ASCII_CHARSETS.minimal,
    fontSize: 15,
    density: 'low',
    brightness: 0.3,
    speed: 0.65,
    scene: 'wave',
    accentTint: [0.34, 0.84, 0.75],
    baseTint: [0.76, 0.83, 0.89],
    safeZone: 'center',
    interactive: false,
    scrollLinked: false,
  },
  ambient: {
    charset: ASCII_CHARSETS.architectural,
    fontSize: 14,
    density: 'low',
    brightness: 0.24,
    speed: 0.55,
    scene: 'voxel',
    accentTint: [0.34, 0.84, 0.75],
    baseTint: [0.72, 0.8, 0.86],
    safeZone: 'none',
    interactive: false,
    scrollLinked: false,
  },
};

export const SCENE_COUNT = 5;

/**
 * Computes an aspect-correct monospace ASCII grid and clamped DPR that targets
 * smooth 60FPS across desktop, tablet, mobile, and lower-power devices.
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
  if (options.density === 'low') densityScale = 1.28;
  else if (options.density === 'medium') densityScale = 1.05;
  else if (options.density === 'high') densityScale = 0.88;
  else {
    densityScale = isMobile ? 1.18 : isTablet ? 1.06 : 1.0;
    if (lowPower) densityScale *= 1.18;
  }

  const stepScale = step === 0 ? 1 : step === 1 ? 1.2 : 1.42;
  const cellHeight = Math.max(9, Math.min(26, Math.round(options.fontSize * densityScale * stepScale)));
  const cellWidth = Math.max(6, Math.round(cellHeight * 0.62));

  const maxCols = isMobile ? 76 : isTablet ? 120 : 176;
  const maxRows = isMobile ? 48 : isTablet ? 64 : 88;
  const cols = Math.max(24, Math.min(maxCols, Math.ceil(width / cellWidth)));
  const rows = Math.max(16, Math.min(maxRows, Math.ceil(height / cellHeight)));

  const rawDpr = hints.devicePixelRatio ?? 1;
  const maxDpr = isMobile || lowPower || step >= 2 ? 1.25 : step === 1 ? 1.5 : 2;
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
    case 'hero-morph':
    default:
      return -1;
  }
}

/**
 * Computes continuous morphing and particle-dissolve state over time and scroll.
 * Holds each sculpted form calmly before dissolving into drifting characters and
 * condensing smoothly into the next form.
 */
export function computeMorphPhase(elapsedSeconds, scene, scrollProgress = 0) {
  const fixed = getSceneIndex(scene);
  if (fixed >= 0) {
    return { fromScene: fixed, toScene: fixed, blend: 0, dissolve: 0 };
  }

  const cycleDuration = 13.5;
  const scrollAdvance = Math.max(0, Math.min(2.2, scrollProgress * 1.65));
  const rawPhase = elapsedSeconds / cycleDuration + scrollAdvance;
  const wrapped = ((rawPhase % SCENE_COUNT) + SCENE_COUNT) % SCENE_COUNT;
  const fromScene = Math.floor(wrapped);
  const toScene = (fromScene + 1) % SCENE_COUNT;
  const local = wrapped - fromScene;

  const morphStart = 0.62;
  if (local <= morphStart) {
    return { fromScene, toScene, blend: 0, dissolve: 0 };
  }

  const t = (local - morphStart) / (1 - morphStart);
  const blend = t * t * (3 - 2 * t);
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
