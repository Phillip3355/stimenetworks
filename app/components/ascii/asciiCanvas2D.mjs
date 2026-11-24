import { computeMorphPhase } from './asciiConfig.mjs';

function hash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy);
  const b = hash(ix + 1, iy);
  const c = hash(ix, iy + 1);
  const d = hash(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x, y) {
  return (
    valueNoise(x, y) * 0.55 +
    valueNoise(x * 2.03 + 11.4, y * 2.01 + 7.2) * 0.3 +
    valueNoise(x * 4.1 + 23.1, y * 4.05 + 15.8) * 0.15
  );
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function evalScene2D(sceneIndex, px, py, t, mx, my) {
  if (sceneIndex === 1) {
    let lum = 0;
    let accent = 0;
    for (let i = 0; i < 5; i++) {
      const yBase = 0.36 - i * 0.19;
      const x = (px + mx * 0.08) * (1.8 + i * 0.25) + t * (0.35 + i * 0.08);
      const yCurve = yBase + Math.sin(x * 1.6 + i) * 0.12 + (fbm(x * 0.8, t * 0.2 + i) - 0.5) * 0.16;
      const d = Math.abs(py - yCurve);
      const ribbon = smoothstep(0.09, 0, d);
      if (ribbon > lum) {
        lum = ribbon * (0.55 + 0.45 * (i / 4));
        accent = ribbon * 0.72;
      }
    }
    return [clamp01(lum), clamp01(accent)];
  }

  if (sceneIndex === 2) {
    const qx = px - (0.14 + mx * 0.08);
    const qy = py - (0.02 + my * 0.06);
    const r = 0.44;
    const d2 = qx * qx + qy * qy;
    let lum = 0;
    let accent = 0;
    const cosA = Math.cos(-0.42);
    const sinA = Math.sin(-0.42);
    const rx = cosA * qx - sinA * qy;
    const ry = (sinA * qx + cosA * qy) * 3.0;
    const ring = smoothstep(0.14, 0.02, Math.abs(Math.hypot(rx, ry) - 0.75)) * 0.7;

    if (ry > 0 && d2 > r * r) {
      lum = ring;
      accent = ring * 0.65;
    }
    if (d2 <= r * r) {
      const z = Math.sqrt(Math.max(0, r * r - d2));
      const nx = qx / r;
      const ny = qy / r;
      const nz = z / r;
      const diff = Math.max(0, nx * 0.62 + ny * 0.42 + nz * 0.66);
      const rim = Math.pow(1 - Math.max(0, nz), 2.1);
      const bands = 0.65 + 0.35 * Math.sin(ny * 14 + t * 0.4 + nx * 3);
      lum = (diff * 0.85 + rim * 0.65) * bands;
      accent = rim * 0.8;
    }
    if (ry <= 0) {
      lum = Math.max(lum, ring);
      accent = Math.max(accent, ring * 0.72);
    }
    return [clamp01(lum), clamp01(accent)];
  }

  if (sceneIndex === 3 || sceneIndex === 4) {
    const qx = px - 0.14;
    const qy = py;
    const angle = t * 0.25 + mx * 0.4;
    const rx = Math.cos(angle) * qx - Math.sin(angle) * qy;
    const ry = Math.sin(angle) * qx + Math.cos(angle) * qy;
    if (sceneIndex === 3) {
      const col = Math.floor((qx + 0.55) * 7);
      const h = -0.1 + 0.48 * hash(col, 3.1) + Math.sin(t * 0.5 + col) * 0.03;
      const inside = qx > -0.55 && qx < 0.7 && qy < h && qy > -0.55;
      if (inside) {
        const edge = Math.abs(Math.sin(qx * 22)) > 0.86 || Math.abs(Math.sin(qy * 22)) > 0.86 ? 0.35 : 0;
        const shade = clamp01(0.32 + smoothstep(-0.55, 0.4, qy) * 0.45 + edge);
        return [shade, edge * 1.4];
      }
      return [0, 0];
    }
    const rad = Math.hypot(rx, ry);
    const ring1 = smoothstep(0.11, 0.02, Math.abs(rad - 0.48));
    const core = smoothstep(0.34, 0.05, Math.abs(rx) + Math.abs(ry));
    const lum = Math.max(ring1 * (0.6 + 0.4 * Math.sin(Math.atan2(ry, rx) * 3 + t)), core * 0.9);
    return [clamp01(lum), clamp01(ring1 * 0.8)];
  }

  let lum = 0;
  let accent = 0;

  const sx = px - (0.18 + mx * 0.05);
  const sy = py - (0.25 + my * 0.04);
  const r = 0.32;
  const d2 = sx * sx + sy * sy;
  if (d2 <= r * r) {
    const z = Math.sqrt(Math.max(0, r * r - d2));
    const nx = sx / r;
    const ny = sy / r;
    const nz = z / r;
    const diff = Math.max(0, nx * 0.62 + ny * 0.42 + nz * 0.66);
    const rim = Math.pow(1 - Math.max(0, nz), 2.3);
    const bands = 0.65 + 0.35 * Math.sin(ny * 15 + t * 0.35);
    lum = Math.max(lum, (diff * 0.88 + rim * 0.65) * bands);
    accent = Math.max(accent, rim * 0.72);
  } else {
    const rx = Math.cos(-0.34) * sx - Math.sin(-0.34) * sy;
    const ry = (Math.sin(-0.34) * sx + Math.cos(-0.34) * sy) * 2.8;
    const ring = smoothstep(0.08, 0.015, Math.abs(Math.hypot(rx, ry) - 0.53)) * 0.45;
    lum = Math.max(lum, ring);
    accent = Math.max(accent, ring * 0.55);
  }

  const vx = px - (0.86 + mx * 0.08);
  const vy = py + 0.06;
  if (vx > -0.52 && vx < 0.75 && vy > -0.62 && vy < 0.5) {
    const col = Math.floor((vx + 0.52) * 8.5);
    const h = 0.02 + 0.34 * hash(col, 1.7);
    if (vy < h) {
      const fade = smoothstep(-0.52, -0.2, vx);
      lum = Math.max(lum, (0.32 + smoothstep(-0.4, 0.3, vy) * 0.36) * fade);
    }
  }

  for (let i = 0; i < 4; i++) {
    const depth = (i + 1) / 4;
    const x = px * (1.25 + i * 0.35) + t * (0.035 + i * 0.015) + mx * (0.04 + depth * 0.08);
    const ridge = fbm(x * 1.2 + i * 3.7, i * 1.9 + 0.5);
    const peak = 1 - Math.abs(ridge * 2 - 1);
    const yLine = -0.14 - i * 0.15 + peak * (0.36 - i * 0.04) + Math.sin(x * 1.7 + i) * 0.05;
    if (py < yLine) {
      const below = yLine - py;
      const rim = Math.exp(-below * (16 + i * 4));
      const shade = (0.14 + 0.58 * rim) * (0.72 + 0.32 * depth);
      lum = shade;
      accent = rim * (0.35 + 0.45 * depth);
    }
  }

  return [clamp01(lum), clamp01(accent)];
}

/**
 * Pure Canvas 2D renderer used both as an automatic fallback when WebGL is
 * unavailable and for crisp single-frame static rendering under reduced motion.
 */
export function renderAsciiFrame2D(
  ctx,
  width,
  height,
  grid,
  config,
  elapsedSeconds,
  mouseX,
  mouseY,
  scrollProgress,
) {
  ctx.clearRect(0, 0, width, height);

  const charset = config.charset;
  const glyphCount = charset.length;
  const cellW = width / grid.cols;
  const cellH = height / grid.rows;
  const aspect = Math.min(width / Math.max(height, 1), 1.95);
  const morph = computeMorphPhase(elapsedSeconds, config.scene, scrollProgress);

  const fontPx = Math.max(9, Math.round(cellH * 0.92));
  ctx.font = `400 ${fontPx}px "Geist Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const [br, bg, bb] = config.baseTint;
  const [ar, ag, ab] = config.accentTint;

  for (let row = 0; row < grid.rows; row++) {
    const uvY = 1 - (row + 0.5) / grid.rows;
    const py = (uvY - 0.5) * 2;
    const drawY = (row + 0.5) * cellH;

    for (let col = 0; col < grid.cols; col++) {
      const uvX = (col + 0.5) / grid.cols;
      const px = (uvX - 0.5) * 2 * aspect;

      const cellRand = hash(col, row);
      const waveOrder = clamp01(uvX * 0.58 + (1 - uvY) * 0.24 + cellRand * 0.18);
      const localBlend = smoothstep(waveOrder * 0.52, waveOrder * 0.52 + 0.48, morph.blend);
      const localDissolve = Math.sin(localBlend * Math.PI) * morph.dissolve;

      const driftX = Math.cos(cellRand * 6.283 + elapsedSeconds * 0.8) * localDissolve * 0.16;
      const driftY = Math.sin(cellRand * 6.283 - elapsedSeconds * 0.6) * localDissolve * 0.16;

      const [lFrom, aFrom] = evalScene2D(morph.fromScene, px + driftX, py + driftY, elapsedSeconds, mouseX, mouseY);
      const [lTo, aTo] =
        morph.blend > 0.001
          ? evalScene2D(morph.toScene, px - driftX, py - driftY, elapsedSeconds, mouseX, mouseY)
          : [lFrom, aFrom];

      let lum = lFrom + (lTo - lFrom) * localBlend;
      let accent = aFrom + (aTo - aFrom) * localBlend;

      if (localDissolve > 0.05) {
        const spark = smoothstep(0.68, 0.95, hash(col + Math.floor(elapsedSeconds * 4), row));
        lum = Math.max(lum * (1 - localDissolve * 0.25), localDissolve * spark * 0.78);
        accent = Math.max(accent, localDissolve * spark * 0.8);
      }

      lum *= config.brightness;

      if (config.safeZone === 'left') {
        const mask = smoothstep(0.15, 1.35, Math.hypot((uvX - 0.24) / 0.3, (uvY - 0.54) / 0.34));
        lum *= 0.24 + 0.76 * mask;
      } else if (config.safeZone === 'center') {
        const mask = smoothstep(0.15, 1.25, Math.hypot((uvX - 0.5) * 1.4, (uvY - 0.5) * 1.6));
        lum *= 0.32 + 0.68 * mask;
      }

      const vignette = smoothstep(1.22, 0.32, Math.hypot((uvX - 0.5) * 1.18, (uvY - 0.5) * 1.32));
      lum = clamp01(lum * (0.35 + 0.65 * vignette));

      const glyphIdx = Math.floor(lum * (glyphCount - 0.001));
      if (glyphIdx <= 0) continue;

      const char = charset[glyphIdx];
      const mixA = clamp01(accent * 0.75);
      const r = Math.round((br + (ar - br) * mixA) * 255);
      const g = Math.round((bg + (ag - bg) * mixA) * 255);
      const b = Math.round((bb + (ab - bb) * mixA) * 255);
      const alpha = clamp01(0.18 + lum * 0.8);

      ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(2)})`;
      ctx.fillText(char, (col + 0.5) * cellW, drawY);
    }
  }
}
