export const ASCII_VERTEX_SHADER = `
attribute vec2 a_position;
varying vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

export const ASCII_FRAGMENT_SHADER = `
precision highp float;

varying vec2 v_uv;

uniform sampler2D u_atlas;
uniform float u_glyphCount;
uniform vec2 u_grid;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_fromScene;
uniform float u_toScene;
uniform float u_blend;
uniform float u_dissolve;
uniform vec2 u_mouse;
uniform float u_scroll;
uniform float u_brightness;
uniform float u_safeZone;
uniform vec3 u_baseTint;
uniform vec3 u_accentTint;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    value += amp * noise2(p);
    p = rot * p * 2.02 + vec2(17.1, 31.7);
    amp *= 0.5;
  }
  return value;
}

mat2 rot2(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

vec2 sceneHorizon(vec2 uv, vec2 p, float t) {
  float lum = 0.0;
  float accent = 0.0;

  vec2 spCenter = vec2(0.18 + u_mouse.x * 0.055, 0.25 + u_mouse.y * 0.04 - u_scroll * 0.08);
  vec2 sp = p - spCenter;
  float r = 0.33;
  float d2 = dot(sp, sp);
  float inSphere = step(d2, r * r);

  vec2 rp = rot2(-0.34) * sp;
  rp.y *= 2.85;
  float ringDist = abs(length(rp) - 0.54);
  float ringMask = smoothstep(0.085, 0.015, ringDist);
  float ringAngle = atan(rp.y, rp.x);
  float ringBands = 0.55 + 0.45 * sin(length(rp) * 70.0 + ringAngle * 2.0 - t * 0.6);
  float ringLight = ringMask * ringBands * 0.48;
  if (rp.y > 0.0) {
    lum = max(lum, ringLight * (1.0 - inSphere * 0.92));
    accent = max(accent, ringLight * 0.55);
  }

  if (inSphere > 0.5) {
    float z = sqrt(max(0.0, r * r - d2));
    vec3 n = normalize(vec3(sp.x, sp.y, z));
    vec3 lightDir = normalize(vec3(0.62 + u_mouse.x * 0.25, 0.42 + u_mouse.y * 0.15, 0.68));
    float diff = max(dot(n, lightDir), 0.0);
    float rim = pow(1.0 - max(n.z, 0.0), 2.4);

    float lon = atan(n.x, n.z) + t * 0.22;
    float lat = asin(clamp(n.y, -1.0, 1.0));
    float bands = 0.62 + 0.38 * sin(lat * 16.0 + fbm(vec2(lon * 2.1, lat * 3.0)) * 2.8);
    float sphereLum = (diff * 0.88 + rim * 0.65) * bands;
    lum = max(lum, sphereLum);
    accent = max(accent, rim * 0.72 + diff * 0.2);
  }

  if (rp.y <= 0.0) {
    lum = max(lum, ringLight * 0.95);
    accent = max(accent, ringLight * 0.68);
  }

  vec2 vp = p - vec2(0.86 + u_mouse.x * 0.09, -0.06 + u_mouse.y * 0.04);
  if (vp.x > -0.52 && vp.x < 0.75 && vp.y > -0.75 && vp.y < 0.55) {
    float colIdx = floor((vp.x + 0.52) * 8.5);
    float stepH = 0.02 + 0.36 * fract(sin(colIdx * 12.9898) * 43758.5453);
    float terraced = floor(stepH * 7.0) / 7.0 + sin(t * 0.45 + colIdx * 0.8) * 0.025;
    if (vp.y < terraced && vp.y > -0.62) {
      vec2 bCell = fract(vec2(vp.x * 8.5, vp.y * 10.5));
      float edge = smoothstep(0.08, 0.0, min(bCell.x, bCell.y)) + smoothstep(0.92, 1.0, max(bCell.x, bCell.y));
      float faceShade = 0.28 + 0.42 * smoothstep(-0.45, 0.35, vp.y) + 0.25 * edge;
      float arch = step(0.18, fract((vp.x + 0.52) * 4.25)) * step(0.15, vp.y + 0.42);
      float voxelFade = smoothstep(-0.52, -0.22, vp.x) * smoothstep(0.55, 0.15, vp.y);
      float vLum = faceShade * voxelFade * (0.55 + 0.45 * arch) * 0.78;
      lum = max(lum, vLum);
      accent = max(accent, edge * voxelFade * 0.45);
    }
  }

  float waveBaseX = p.x + 0.26 - u_mouse.x * 0.07;
  float crestCurve = -0.08 + 0.24 * exp(-pow((waveBaseX + 0.08) * 2.5, 2.0))
    + 0.08 * sin(waveBaseX * 5.2 - t * 0.65);
  float curlDist = length((p - vec2(-0.24 + u_mouse.x * 0.06, 0.02)) * vec2(1.15, 1.45));
  float curlArc = smoothstep(0.30, 0.16, curlDist) * smoothstep(0.08, 0.17, curlDist);
  float curlAngle = atan(p.y - 0.02, p.x + 0.24);
  float curlMask = curlArc * smoothstep(-0.3, 1.8, curlAngle) * smoothstep(3.1, 1.7, curlAngle);
  float waveStriations = 0.5 + 0.5 * sin(curlDist * 65.0 - t * 1.4 + curlAngle * 3.0);
  if (curlMask > 0.04) {
    lum = max(lum, curlMask * (0.45 + 0.55 * waveStriations));
    accent = max(accent, curlMask * 0.52);
  }
  float waveBand = smoothstep(0.11, 0.0, abs(p.y - crestCurve)) * smoothstep(0.55, -0.85, p.x);
  lum = max(lum, waveBand * 0.42 * (0.6 + 0.4 * sin(p.x * 28.0 - t * 1.1)));

  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float depth = (fi + 1.0) / 4.0;
    float parallax = (0.04 + depth * 0.09);
    float x = p.x * (1.25 + fi * 0.35) + t * (0.035 + fi * 0.015) + u_mouse.x * parallax * 1.6;
    float ridge = fbm(vec2(x * 1.2 + fi * 3.7, fi * 1.9 + 0.5));
    float ridgePeak = 1.0 - abs(ridge * 2.0 - 1.0);
    float yLine = -0.14 - fi * 0.15 + ridgePeak * (0.36 - fi * 0.04)
      + sin(x * 1.7 + fi) * 0.05 + u_mouse.y * parallax;

    if (p.y < yLine) {
      float below = yLine - p.y;
      float slope = fbm(vec2((x + 0.06) * 1.2 + fi * 3.7, fi * 1.9 + 0.5)) - ridge;
      float ridgeRim = exp(-below * (16.0 + fi * 4.0));
      float contour = 0.5 + 0.5 * sin(below * 52.0 + ridge * 8.0);
      float bodyShade = (0.14 + 0.52 * ridgeRim + 0.16 * contour * exp(-below * 4.5))
        * (0.75 + 0.55 * clamp(slope * 4.0 + 0.5, 0.0, 1.0));
      lum = mix(lum * 0.15, bodyShade * (0.72 + 0.35 * depth), smoothstep(0.0, 0.03, below));
      accent = mix(accent * 0.2, ridgeRim * (0.35 + 0.45 * depth), smoothstep(0.0, 0.03, below));
    }
  }

  float stars = step(0.992, hash12(floor(uv * u_grid) + floor(t * 0.35) * 0.01)) * smoothstep(-0.1, 0.55, p.y);
  lum = max(lum, stars * 0.42);

  return vec2(clamp(lum, 0.0, 1.0), clamp(accent, 0.0, 1.0));
}

vec2 sceneWave(vec2 p, float t) {
  float lum = 0.0;
  float accent = 0.0;
  vec2 q = p + u_mouse * 0.08;

  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float z = 0.45 + fi * 0.22;
    float yBase = 0.38 - fi * 0.18;
    float x = q.x * (1.8 + fi * 0.25) + t * (0.35 + fi * 0.08);
    float h = sin(x * 1.6 + fi * 1.1) * 0.11
      + sin(x * 3.1 - t * 0.75 + fi) * 0.055
      + (fbm(vec2(x * 0.85, t * 0.22 + fi * 2.1)) - 0.5) * 0.18;
    float yCurve = yBase + h;
    float dist = abs(q.y - yCurve);
    float ribbon = smoothstep(0.085, 0.0, dist);
    float fill = smoothstep(0.0, 0.02, yCurve - q.y) * exp(-max(0.0, yCurve - q.y) * 9.0);
    float spec = pow(ribbon, 2.2) * (0.55 + 0.45 * cos(x * 2.4 - t));
    lum = max(lum, (fill * 0.45 + spec * 0.85) * (0.55 + 0.45 * z / 1.55));
    accent = max(accent, spec * 0.85);
  }
  return vec2(clamp(lum, 0.0, 1.0), clamp(accent, 0.0, 1.0));
}

vec2 scenePlanet(vec2 p, float t) {
  vec2 center = vec2(0.14 + u_mouse.x * 0.08, 0.02 + u_mouse.y * 0.06);
  vec2 q = p - center;
  float r = 0.44;
  float d2 = dot(q, q);
  float inSphere = step(d2, r * r);
  float lum = 0.0;
  float accent = 0.0;

  vec2 rp = rot2(-0.42 + sin(t * 0.18) * 0.06) * q;
  rp.y *= 3.1;
  float ringLen = length(rp);
  float ring = smoothstep(0.14, 0.02, abs(ringLen - 0.76)) * (0.5 + 0.5 * sin(ringLen * 85.0 - t * 0.9));
  float outerRing = smoothstep(0.06, 0.01, abs(ringLen - 0.96)) * 0.55;
  float rings = max(ring * 0.78, outerRing);

  if (rp.y > 0.0) {
    lum = max(lum, rings * (1.0 - inSphere));
    accent = max(accent, rings * 0.6);
  }

  if (inSphere > 0.5) {
    float z = sqrt(max(0.0, r * r - d2));
    vec3 n = normalize(vec3(q.x, q.y, z));
    vec3 lDir = normalize(vec3(cos(t * 0.25) * 0.65 + 0.3, 0.45, 0.65));
    float diff = max(dot(n, lDir), 0.0);
    float rim = pow(1.0 - max(n.z, 0.0), 2.2);
    float lon = atan(n.x, n.z) + t * 0.28;
    float lat = asin(clamp(n.y, -1.0, 1.0));
    float topo = fbm(vec2(lon * 2.2, lat * 2.8));
    float grid = smoothstep(0.92, 0.99, abs(sin(lat * 14.0))) * 0.25;
    lum = diff * (0.55 + 0.55 * topo) + rim * 0.72 + grid;
    accent = rim * 0.85 + grid;
  }

  if (rp.y <= 0.0) {
    lum = max(lum, rings);
    accent = max(accent, rings * 0.72);
  }

  float dust = fbm(rot2(t * 0.07) * q * 3.5 + vec2(4.2, 1.9));
  float halo = smoothstep(1.15, 0.48, length(q)) * smoothstep(0.62, 0.88, dust) * 0.38;
  lum = max(lum, halo);
  accent = max(accent, halo * 0.5);

  return vec2(clamp(lum, 0.0, 1.0), clamp(accent, 0.0, 1.0));
}

float sdBox(vec3 p, vec3 b) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}

float mapVoxel(vec3 p, float t) {
  p.xz = rot2(t * 0.26 + u_mouse.x * 0.45) * p.xz;
  p.yz = rot2(0.32 + u_mouse.y * 0.25) * p.yz;

  float base = sdBox(p - vec3(0.0, -0.34, 0.0), vec3(0.72, 0.14, 0.72));
  float core = sdBox(p - vec3(0.0, 0.04, 0.0), vec3(0.42, 0.42, 0.42));
  float tower1 = sdBox(p - vec3(-0.34, 0.26, 0.28), vec3(0.18, 0.48, 0.18));
  float tower2 = sdBox(p - vec3(0.36, 0.18, -0.26), vec3(0.20, 0.38, 0.20));
  float float1 = sdBox(p - vec3(0.48, 0.52 + sin(t * 0.9) * 0.06, 0.36), vec3(0.12, 0.12, 0.12));
  float float2 = sdBox(p - vec3(-0.56, 0.42 + cos(t * 0.8) * 0.06, -0.34), vec3(0.11, 0.11, 0.11));
  float archCut = sdBox(p - vec3(0.0, -0.08, 0.0), vec3(0.18, 0.26, 0.55));

  float d = min(base, core);
  d = min(d, min(tower1, tower2));
  d = max(d, -archCut);
  d = min(d, min(float1, float2));
  return d;
}

vec2 sceneVoxel(vec2 p, float t) {
  vec3 ro = vec3(0.28, 0.32, 2.35);
  vec3 rd = normalize(vec3(p.x - 0.14, p.y - 0.02, -1.55));
  float dist = 0.0;
  bool hit = false;

  for (int i = 0; i < 28; i++) {
    vec3 pos = ro + rd * dist;
    float d = mapVoxel(pos, t);
    if (d < 0.012) {
      hit = true;
      break;
    }
    if (dist > 4.2) break;
    dist += d * 0.92;
  }

  if (!hit) {
    float floorFade = smoothstep(-0.15, -0.68, p.y);
    float gridLine = smoothstep(0.92, 0.99, max(abs(sin(p.x * 16.0 + t * 0.2)), abs(sin(p.y * 22.0))));
    return vec2(floorFade * gridLine * 0.22, floorFade * gridLine * 0.35);
  }

  vec3 pos = ro + rd * dist;
  vec2 e = vec2(0.015, 0.0);
  vec3 n = normalize(vec3(
    mapVoxel(pos + e.xyy, t) - mapVoxel(pos - e.xyy, t),
    mapVoxel(pos + e.yxy, t) - mapVoxel(pos - e.yxy, t),
    mapVoxel(pos + e.yyx, t) - mapVoxel(pos - e.yyx, t)
  ));
  vec3 lDir = normalize(vec3(0.65, 0.78, 0.55));
  float diff = max(dot(n, lDir), 0.0);
  float rim = pow(1.0 - max(dot(n, -rd), 0.0), 2.3);
  float topGlow = max(n.y, 0.0) * 0.35;
  float lum = 0.22 + diff * 0.68 + rim * 0.45 + topGlow;
  return vec2(clamp(lum, 0.0, 1.0), clamp(rim * 0.75 + topGlow, 0.0, 1.0));
}

float mapEmblem(vec3 p, float t) {
  p.xz = rot2(t * 0.30 + u_mouse.x * 0.5) * p.xz;
  p.xy = rot2(t * 0.16 + u_mouse.y * 0.3) * p.xy;

  vec2 q1 = vec2(length(p.xz) - 0.56, p.y);
  float torus1 = length(q1) - 0.12;

  vec3 p2 = p;
  p2.yz = rot2(1.047) * p2.yz;
  vec2 q2 = vec2(length(p2.xz) - 0.56, p2.y);
  float torus2 = length(q2) - 0.11;

  vec3 p3 = p;
  p3.xy = rot2(1.047) * p3.xy;
  vec2 q3 = vec2(length(p3.xz) - 0.56, p3.y);
  float torus3 = length(q3) - 0.10;

  vec3 ap = abs(p);
  float oct = (ap.x + ap.y + ap.z - 0.34) * 0.57735;

  return min(min(torus1, torus2), min(torus3, oct));
}

vec2 sceneEmblem(vec2 p, float t) {
  vec3 ro = vec3(0.0, 0.0, 2.25);
  vec3 rd = normalize(vec3(p.x - 0.16, p.y, -1.6));
  float dist = 0.0;
  bool hit = false;

  for (int i = 0; i < 26; i++) {
    vec3 pos = ro + rd * dist;
    float d = mapEmblem(pos, t);
    if (d < 0.012) {
      hit = true;
      break;
    }
    if (dist > 4.0) break;
    dist += d * 0.9;
  }

  if (!hit) {
    float radial = smoothstep(0.95, 0.25, length(p - vec2(0.16, 0.0)));
    float rings = 0.5 + 0.5 * sin(length(p - vec2(0.16, 0.0)) * 26.0 - t * 0.8);
    return vec2(radial * rings * 0.14, radial * 0.32);
  }

  vec3 pos = ro + rd * dist;
  vec2 e = vec2(0.015, 0.0);
  vec3 n = normalize(vec3(
    mapEmblem(pos + e.xyy, t) - mapEmblem(pos - e.xyy, t),
    mapEmblem(pos + e.yxy, t) - mapEmblem(pos - e.yxy, t),
    mapEmblem(pos + e.yyx, t) - mapEmblem(pos - e.yyx, t)
  ));
  vec3 lDir = normalize(vec3(0.55, 0.72, 0.65));
  float diff = max(dot(n, lDir), 0.0);
  float rim = pow(1.0 - max(dot(n, -rd), 0.0), 2.1);
  return vec2(clamp(0.2 + diff * 0.68 + rim * 0.55, 0.0, 1.0), clamp(rim * 0.88 + 0.25, 0.0, 1.0));
}

vec2 evaluateScene(float idx, vec2 uv, vec2 p, float t) {
  if (idx < 0.5) return sceneHorizon(uv, p, t);
  if (idx < 1.5) return sceneWave(p, t);
  if (idx < 2.5) return scenePlanet(p, t);
  if (idx < 3.5) return sceneVoxel(p, t);
  return sceneEmblem(p, t);
}

void main() {
  vec2 cellCoord = floor(v_uv * u_grid);
  vec2 cellUV = fract(v_uv * u_grid);
  vec2 cellCenter = (cellCoord + 0.5) / u_grid;

  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (cellCenter - 0.5) * 2.0;
  p.x *= min(aspect, 1.95);

  float t = u_time;

  float cellRand = hash12(cellCoord);
  float waveOrder = clamp(cellCenter.x * 0.58 + (1.0 - cellCenter.y) * 0.24 + cellRand * 0.18, 0.0, 1.0);
  float localBlend = smoothstep(waveOrder * 0.52, waveOrder * 0.52 + 0.48, u_blend);
  float localDissolve = sin(localBlend * 3.14159265) * u_dissolve;

  float angle = fbm(cellCenter * 4.5 + vec2(t * 0.35, -t * 0.22)) * 6.28318;
  vec2 drift = vec2(cos(angle), sin(angle)) * localDissolve * 0.22;

  vec2 sFrom = evaluateScene(u_fromScene, cellCenter + drift * 0.5, p + drift, t);
  vec2 sTo = u_blend > 0.001
    ? evaluateScene(u_toScene, cellCenter - drift * 0.5, p - drift, t)
    : sFrom;

  vec2 field = mix(sFrom, sTo, localBlend);

  float spark = smoothstep(0.68, 0.96, fbm(cellCenter * 10.5 - vec2(t * 0.9, t * 0.45)));
  field.x = max(field.x * (1.0 - localDissolve * 0.25), localDissolve * spark * 0.82);
  field.y = max(field.y, localDissolve * spark * 0.85);

  float shimmer = 0.92 + 0.08 * sin(t * 1.4 + cellRand * 6.28318 + p.x * 2.5);
  float lum = field.x * shimmer * u_brightness;
  float accent = field.y;

  if (u_safeZone > 0.5 && u_safeZone < 1.5) {
    float dx = (cellCenter.x - 0.24) / 0.30;
    float dy = (cellCenter.y - 0.54) / 0.34;
    float mask = smoothstep(0.15, 1.35, length(vec2(dx, dy)));
    lum *= mix(0.24, 1.0, mask);
  } else if (u_safeZone >= 1.5 && u_safeZone < 2.5) {
    float mask = smoothstep(0.15, 1.25, length((cellCenter - 0.5) * vec2(1.4, 1.6)));
    lum *= mix(0.32, 1.0, mask);
  } else if (u_safeZone >= 2.5) {
    float dx = (cellCenter.x - 0.76) / 0.30;
    float dy = (cellCenter.y - 0.54) / 0.34;
    float mask = smoothstep(0.15, 1.35, length(vec2(dx, dy)));
    lum *= mix(0.26, 1.0, mask);
  }

  float edgeVignette = smoothstep(1.22, 0.32, length((cellCenter - 0.5) * vec2(1.18, 1.32)));
  lum *= (0.35 + 0.65 * edgeVignette);

  float clampedLum = clamp(lum, 0.0, 1.0);
  float glyphIndex = floor(clampedLum * (u_glyphCount - 0.001));
  float atlasU = (glyphIndex + clamp(cellUV.x, 0.02, 0.98)) / u_glyphCount;
  float atlasV = 1.0 - clamp(cellUV.y, 0.02, 0.98);
  float glyphAlpha = texture2D(u_atlas, vec2(atlasU, atlasV)).a;

  vec3 inkColor = mix(u_baseTint, u_accentTint, clamp(accent * 0.78, 0.0, 0.85));
  float intensity = smoothstep(0.04, 0.95, clampedLum);
  vec3 glyphRGB = inkColor * (0.28 + 0.82 * intensity);

  vec3 glowRGB = mix(vec3(0.06, 0.11, 0.14), u_accentTint * 0.18, accent) * pow(clampedLum, 2.0) * 0.55;

  vec3 finalColor = glowRGB + glyphRGB * glyphAlpha * (0.25 + 0.75 * intensity);
  float finalAlpha = clamp(glyphAlpha * intensity * 0.96 + length(glowRGB) * 0.45, 0.0, 1.0);

  gl_FragColor = vec4(finalColor, finalAlpha);
}
`;
