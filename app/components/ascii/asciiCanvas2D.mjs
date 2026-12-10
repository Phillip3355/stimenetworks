import { computeMorphPhase, ROTATION_PERIOD_SECONDS } from './asciiConfig.mjs';

const TAU = Math.PI * 2;
const ROT_SPEED = TAU / ROTATION_PERIOD_SECONDS;

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function smin(a, b, k) {
  const h = clamp01(0.5 + (0.5 * (b - a)) / k);
  return b * (1 - h) + a * h - k * h * (1 - h);
}

function sdRoundBox(px, py, pz, bx, by, bz, r) {
  const qx = Math.abs(px) - bx;
  const qy = Math.abs(py) - by;
  const qz = Math.abs(pz) - bz;
  const mx = Math.max(qx, 0);
  const my = Math.max(qy, 0);
  const mz = Math.max(qz, 0);
  return Math.hypot(mx, my, mz) + Math.min(Math.max(qx, Math.max(qy, qz)), 0) - r;
}

function sdTorus(px, py, pz, tx, ty) {
  const qx = Math.hypot(px, pz) - tx;
  return Math.hypot(qx, py) - ty;
}

function sdFloatingBlocks2D(px, py, pz, t, scale) {
  const b1 = sdRoundBox(
    px - 0.74 * scale,
    py - (0.34 + Math.sin(t * 1.15) * 0.08),
    pz - 0.28 * scale,
    0.115,
    0.115,
    0.115,
    0.018,
  );
  const b2 = sdRoundBox(
    px + 0.76 * scale,
    py - (-0.22 + Math.cos(t * 0.95) * 0.09),
    pz + 0.32 * scale,
    0.095,
    0.095,
    0.095,
    0.015,
  );
  const b3 = sdRoundBox(
    px + 0.42 * scale,
    py - (0.62 + Math.sin(t * 1.05 + 1.7) * 0.07),
    pz - 0.56 * scale,
    0.082,
    0.082,
    0.082,
    0.014,
  );
  const b4 = sdRoundBox(
    px - 0.46 * scale,
    py - (-0.56 + Math.cos(t * 1.2 + 0.9) * 0.07),
    pz + 0.52 * scale,
    0.088,
    0.088,
    0.088,
    0.014,
  );
  return Math.min(Math.min(b1, b2), Math.min(b3, b4));
}

function evalSceneSDF2D(idx, px, py, pz, t) {
  if (idx === 0) {
    const ripple = Math.sin(px * 3.4 + t * 0.72) * Math.cos(py * 3.1 - t * 0.56) * 0.025;
    const sphere = Math.hypot(px, py, pz) - 0.58 + ripple;
    const ca = Math.cos(-0.42);
    const sa = Math.sin(-0.42);
    const rx = ca * px - sa * py;
    const ry0 = sa * px + ca * py;
    const cb = Math.cos(0.32 + Math.sin(t * 0.32) * 0.1);
    const sb = Math.sin(0.32 + Math.sin(t * 0.32) * 0.1);
    const ry = cb * ry0 - sb * pz;
    const rz = sb * ry0 + cb * pz;
    const ring = sdTorus(rx, ry, rz, 0.94, 0.072);
    return Math.min(smin(sphere, ring, 0.07), sdFloatingBlocks2D(px, py, pz, t, 1.05));
  }
  if (idx === 1) {
    const c = Math.cos(0.58);
    const s = Math.sin(0.58);
    const qy = c * py - s * pz;
    const qz = s * py + c * pz;
    const r = Math.hypot(px, qz);
    const w = Math.sin(px * 3.2 - t * 1.15) * Math.cos(qz * 2.4 + t * 0.72) * 0.22 + Math.sin(r * 5.2 - t * 1.45) * 0.12 * Math.exp(-r * 0.45);
    return Math.max(Math.abs(qy - w) - 0.068, Math.hypot(px, qy, qz) - 1.05);
  }
  if (idx === 2) {
    const a = Math.atan2(pz, px);
    const r = Math.hypot(px, pz) - 0.68;
    const ang = a * 1.5 + t * 0.45;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const cx = ca * r - sa * py;
    const cy = sa * r + ca * py;
    const d1 = Math.hypot(cx - 0.18, cy) - 0.14;
    const d2 = Math.hypot(cx + 0.18, cy) - 0.14;
    const core = Math.hypot(px, py, pz) - 0.32;
    return smin(Math.min(d1, d2), core, 0.14);
  }
  if (idx === 3) {
    const t0 = sdRoundBox(px, py + 0.44, pz, 0.74, 0.1, 0.74, 0.022);
    const t1 = sdRoundBox(px + 0.08, py + 0.22, pz - 0.06, 0.54, 0.14, 0.54, 0.022);
    const t2 = sdRoundBox(px - 0.12, py - 0.04, pz + 0.08, 0.36, 0.18, 0.36, 0.02);
    const tA = sdRoundBox(px + 0.34, py - 0.2, pz - 0.24, 0.16, 0.34, 0.16, 0.02);
    const tB = sdRoundBox(px - 0.34, py - 0.14, pz + 0.26, 0.18, 0.28, 0.18, 0.02);
    const arch = sdRoundBox(px, py + 0.1, pz, 0.16, 0.22, 0.58, 0);
    const terrain = Math.max(Math.min(Math.min(t0, t1), Math.min(t2, Math.min(tA, tB))), -arch);
    return Math.min(terrain, sdFloatingBlocks2D(px, py, pz, t, 0.96));
  }
  if (idx === 4) {
    const t1 = sdTorus(px, py, pz, 0.76, 0.095);
    const c60 = 0.5;
    const s60 = 0.8660254;
    const t2 = sdTorus(px, c60 * py - s60 * pz, s60 * py + c60 * pz, 0.76, 0.09);
    const t3 = sdTorus(c60 * px - s60 * py, s60 * px + c60 * py, pz, 0.76, 0.085);
    const oct = (Math.abs(px) + Math.abs(py) + Math.abs(pz) - (0.42 + Math.sin(t * 0.9) * 0.025)) * 0.57735;
    return smin(Math.min(Math.min(t1, t2), t3), oct, 0.06);
  }
  const ty = py - (0.06 + Math.sin(t * 0.85) * 0.04);
  const head = sdRoundBox(px, ty, pz, 0.42, 0.42, 0.42, 0.028);
  const eyeL = sdRoundBox(px + 0.16, ty - 0.11, pz - 0.39, 0.09, 0.09, 0.12, 0);
  const eyeR = sdRoundBox(px - 0.16, ty - 0.11, pz - 0.39, 0.09, 0.09, 0.12, 0);
  const mouthTop = sdRoundBox(px, ty + 0.05, pz - 0.39, 0.095, 0.085, 0.12, 0);
  const mouthL = sdRoundBox(px + 0.105, ty + 0.17, pz - 0.39, 0.052, 0.095, 0.12, 0);
  const mouthR = sdRoundBox(px - 0.105, ty + 0.17, pz - 0.39, 0.052, 0.095, 0.12, 0);
  const cutouts = Math.min(Math.min(eyeL, eyeR), Math.min(mouthTop, Math.min(mouthL, mouthR)));
  const totem = Math.max(head, -cutouts);
  const plinth1 = sdRoundBox(px, py + 0.52, pz, 0.58, 0.08, 0.58, 0.02);
  const plinth2 = sdRoundBox(px, py + 0.66, pz, 0.76, 0.07, 0.76, 0.02);
  return Math.min(Math.min(totem, Math.min(plinth1, plinth2)), sdFloatingBlocks2D(px, py, pz, t + 1.2, 1.02));
}

/**
 * Pure Canvas 2D raymarched SDF fallback + deterministic static reduced-motion renderer.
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
  const aspect = Math.min(width / Math.max(height, 1), 1.85);
  const morph = computeMorphPhase(elapsedSeconds, config.scene, scrollProgress);

  const fontPx = Math.max(7, Math.round(cellH * 0.94));
  ctx.font = `400 ${fontPx}px "Geist Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const rotY = elapsedSeconds * ROT_SPEED + scrollProgress * 0.35 + mouseX * 0.052;
  const rotX = 0.24 + Math.sin(elapsedSeconds * ROT_SPEED * 0.5) * 0.14 + mouseY * 0.052;
  const cy = Math.cos(rotY);
  const sy = Math.sin(rotY);
  const cx = Math.cos(rotX);
  const sx = Math.sin(rotX);
  const hasHeroBlocks = config.scene === 'hero-morph';
  const urBob = 0.68 + Math.sin(elapsedSeconds * 0.55) * 0.05;
  const llBob = -0.66 + Math.cos(elapsedSeconds * 0.48) * 0.05;
  const urC = Math.cos(0.35 + elapsedSeconds * 0.22);
  const urS = Math.sin(0.35 + elapsedSeconds * 0.22);
  const llC = Math.cos(-0.42 - elapsedSeconds * 0.18);
  const llS = Math.sin(-0.42 - elapsedSeconds * 0.18);

  const mapPoint = (x, y, z) => {
    const rx = cy * x - sy * z;
    const rz0 = sy * x + cy * z;
    const ry = cx * y - sx * rz0;
    const rz = sx * y + cx * rz0;
    const d0 = evalSceneSDF2D(morph.fromScene, rx, ry, rz, elapsedSeconds);
    let d = d0;
    if (morph.blend > 0.001) {
      const d1 = evalSceneSDF2D(morph.toScene, rx, ry, rz, elapsedSeconds);
      d = d0 + (d1 - d0) * morph.blend;
    }
    if (hasHeroBlocks) {
      const ux0 = x - 0.96;
      const uy = y - urBob;
      const uz0 = z + 0.15;
      const ux = urC * ux0 - urS * uz0;
      const uz = urS * ux0 + urC * uz0;
      const urMain = sdRoundBox(ux, uy, uz, 0.145, 0.145, 0.145, 0.022);
      const urSub = sdRoundBox(ux + 0.18, uy + 0.16, uz - 0.14, 0.082, 0.082, 0.082, 0.014);

      const lx0 = x + 0.92;
      const ly = y - llBob;
      const lz0 = z - 0.12;
      const lx = llC * lx0 - llS * lz0;
      const lz = llS * lx0 + llC * lz0;
      const llMain = sdRoundBox(lx, ly, lz, 0.13, 0.13, 0.13, 0.02);
      const llSub = sdRoundBox(lx - 0.16, ly - 0.14, lz + 0.12, 0.074, 0.074, 0.074, 0.012);
      d = Math.min(d, Math.min(Math.min(urMain, urSub), Math.min(llMain, llSub)));
    }
    return d;
  };

  const [br, bg, bb] = config.baseTint;
  const [ar, ag, ab] = config.accentTint;
  const [ir, ig, ib] = config.indigoTint ?? [0.29, 0.871, 0.502];
  const [or, og, ob] = config.orangeTint ?? [0.941, 0.471, 0.239];
  const isLight = config.palette === 'light';

  const shiftX = mouseX * 0.018;
  const shiftY = mouseY * 0.014;

  for (let row = 0; row < grid.rows; row++) {
    const uvY = 1 - (row + 0.5) / grid.rows;
    const py = (uvY - 0.5) * 2 - shiftY;
    const drawY = (row + 0.5) * cellH;

    for (let col = 0; col < grid.cols; col++) {
      const uvX = (col + 0.5) / grid.cols;
      const px = ((uvX - 0.5) * 2 - shiftX) * aspect;

      const rdLen = Math.hypot(px, py, -1.78);
      const rdx = px / rdLen;
      const rdy = py / rdLen;
      const rdz = -1.78 / rdLen;

      let dist = 0;
      let minDist = 10;
      let hit = false;
      for (let i = 0; i < 24; i++) {
        const d = mapPoint(rdx * dist, 0.06 + rdy * dist, 2.85 + rdz * dist);
        if (d < minDist) minDist = d;
        if (d < 0.014) {
          hit = true;
          break;
        }
        if (dist > 5.0) break;
        dist += d * 0.92;
      }

      let lum = 0;
      let cyanW = 0;
      let indigoW = 0;
      let orangeW = 0;

      if (hit) {
        const hx = rdx * dist;
        const hy = 0.06 + rdy * dist;
        const hz = 2.85 + rdz * dist;
        const e = 0.016;
        let nx = mapPoint(hx + e, hy, hz) - mapPoint(hx - e, hy, hz);
        let ny = mapPoint(hx, hy + e, hz) - mapPoint(hx, hy - e, hz);
        let nz = mapPoint(hx, hy, hz + e) - mapPoint(hx, hy, hz - e);
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl;
        ny /= nl;
        nz /= nl;

        const diff = Math.max(0, nx * 0.55 + ny * 0.66 + nz * 0.5);
        const fill = Math.max(0, -nx * 0.72 - ny * 0.25 + nz * 0.45) * 0.34;
        const viewDot = Math.max(0, -(nx * rdx + ny * rdy + nz * rdz));
        const fresnel = Math.pow(1 - viewDot, 2.2);
        lum = (0.16 + diff * 0.72 + fill + fresnel * 0.46) * clamp01(1.18 - dist * 0.19);
        cyanW = clamp01(fresnel * 0.8 + Math.max(nx, 0) * 0.36);
        indigoW = clamp01(Math.max(-nx, 0) * 0.58 * (0.4 + fresnel * 0.6));
        orangeW = clamp01(Math.pow(diff, 4) * 0.65 + Math.max(ny, 0) * fresnel * 0.4);
      } else {
        lum = Math.exp(-minDist * 5.2) * 0.22;
        cyanW = 0.7;
      }

      lum *= config.brightness;
      if (config.safeZone === 'left') {
        const mask = smoothstep(0.15, 1.25, Math.hypot((uvX - 0.24) / 0.34, (uvY - 0.52) / 0.38));
        lum *= 0.22 + 0.78 * mask;
      } else if (config.safeZone === 'center') {
        const mask = smoothstep(0.15, 1.25, Math.hypot((uvX - 0.5) * 1.4, (uvY - 0.5) * 1.6));
        lum *= 0.28 + 0.72 * mask;
      }

      const clamped = clamp01(lum);
      if (clamped < 0.05) continue;

      const glyphIdx = Math.floor(clamped * (glyphCount - 0.001));
      if (glyphIdx <= 0) continue;

      let r = br + (ar - br) * (cyanW * 0.68);
      let g = bg + (ag - bg) * (cyanW * 0.68);
      let b = bb + (ab - bb) * (cyanW * 0.68);
      r += (ir - r) * (indigoW * 0.55);
      g += (ig - g) * (indigoW * 0.55);
      b += (ib - b) * (indigoW * 0.55);
      r += (or - r) * (orangeW * 0.72);
      g += (og - g) * (orangeW * 0.72);
      b += (ob - b) * (orangeW * 0.72);

      const alpha = clamp01((isLight ? 0.35 : 0.28) + clamped * 0.7);
      ctx.fillStyle = `rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${alpha.toFixed(2)})`;
      ctx.fillText(charset[glyphIdx], (col + 0.5) * cellW, drawY);
    }
  }
}
