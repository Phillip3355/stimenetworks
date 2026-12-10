export const ASCII_VERTEX_SHADER = `
attribute vec2 a_position;
varying vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

export const ASCII_FIELD_FRAGMENT_SHADER = `
precision highp float;

varying vec2 v_uv;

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
uniform float u_lightMode;
uniform float u_heroBlocks;
uniform vec3 u_baseTint;
uniform vec3 u_accentTint;
uniform vec3 u_indigoTint;
uniform vec3 u_orangeTint;

const float TAU = 6.28318530718;
// 22-second full rotation period for responsive yet calm spatial motion
const float ROT_SPEED = 6.28318530718 / 22.0;

mat2 rot2(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float sdBox(vec3 p, vec3 b) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}

float sdRoundBox(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

float sdTorus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}

float sdOctahedron(vec3 p, float s) {
  p = abs(p);
  return (p.x + p.y + p.z - s) * 0.57735027;
}

// Smooth procedural surface displacement (low-amplitude breathing)
float surfaceRipple(vec3 p, float t) {
  return sin(p.x * 3.4 + t * 0.72) * cos(p.y * 3.1 - t * 0.56) * sin(p.z * 3.3 + t * 0.42) * 0.028;
}

// Orbiting & gently bobbing beveled voxel cubes (Minecraft computational motif)
float sdfFloatingBlocks(vec3 p, float t, float radiusScale) {
  vec3 c1 = p - vec3(0.74 * radiusScale, 0.34 + sin(t * 1.15) * 0.08, 0.28 * radiusScale);
  c1.xz = rot2(t * 0.45) * c1.xz;
  c1.xy = rot2(0.35 + t * 0.25) * c1.xy;
  float b1 = sdRoundBox(c1, vec3(0.115), 0.018);

  vec3 c2 = p - vec3(-0.76 * radiusScale, -0.22 + cos(t * 0.95) * 0.09, -0.32 * radiusScale);
  c2.yz = rot2(t * 0.38) * c2.yz;
  float b2 = sdRoundBox(c2, vec3(0.095), 0.015);

  vec3 c3 = p - vec3(-0.42 * radiusScale, 0.62 + sin(t * 1.05 + 1.7) * 0.07, 0.56 * radiusScale);
  c3.xz = rot2(-t * 0.52) * c3.xz;
  float b3 = sdRoundBox(c3, vec3(0.082), 0.014);

  vec3 c4 = p - vec3(0.46 * radiusScale, -0.56 + cos(t * 1.2 + 0.9) * 0.07, -0.52 * radiusScale);
  c4.xy = rot2(t * 0.42) * c4.xy;
  float b4 = sdRoundBox(c4, vec3(0.088), 0.014);

  return min(min(b1, b2), min(b3, b4));
}

// Scene 0: Sculpted World Sphere + Tilted Orbital Toroid + Floating Voxel Satellites
float sdfSphereOrbit(vec3 p, float t) {
  float sphere = length(p) - 0.58 + surfaceRipple(p, t);
  vec3 rp = p;
  rp.xy = rot2(-0.42) * rp.xy;
  rp.yz = rot2(0.32 + sin(t * 0.32) * 0.1) * rp.yz;
  float ring = sdTorus(rp, vec2(0.94, 0.072));
  float innerRing = sdTorus(rp, vec2(0.77, 0.032));
  float cubes = sdfFloatingBlocks(p, t, 1.05);
  return min(smin(sphere, min(ring, innerRing), 0.07), cubes);
}

// Scene 1: Continuous 3D Parametric Wave Manifold
float sdfWaveManifold(vec3 p, float t) {
  vec3 q = p;
  q.yz = rot2(0.58) * q.yz;
  float r = length(q.xz);
  float w1 = sin(q.x * 3.2 - t * 1.15) * cos(q.z * 2.4 + t * 0.72) * 0.22;
  float w2 = sin(r * 5.2 - t * 1.45) * 0.12 * exp(-r * 0.45);
  float sheet = abs(q.y - (w1 + w2)) - 0.065;
  float bound = length(q) - 1.05;
  return max(sheet, bound);
}

// Scene 2: Sculpted Twisted Toroid
float sdfTwistedToroid(vec3 p, float t) {
  vec3 q = p;
  float a = atan(q.z, q.x);
  vec2 cp = vec2(length(q.xz) - 0.68, q.y);
  cp = rot2(a * 1.5 + t * 0.45) * cp;
  vec2 lobe1 = cp - vec2(0.18, 0.0);
  vec2 lobe2 = cp + vec2(0.18, 0.0);
  float d1 = length(lobe1) - 0.14;
  float d2 = length(lobe2) - 0.14;
  float core = length(p) - 0.32 + surfaceRipple(p, t);
  return smin(min(d1, d2), core, 0.14);
}

// Scene 3: Stepped Voxel Terrain & Floating Block Cluster
float sdfVoxelMonolith(vec3 p, float t) {
  float terrace0 = sdRoundBox(p - vec3(0.0, -0.44, 0.0), vec3(0.74, 0.10, 0.74), 0.022);
  float terrace1 = sdRoundBox(p - vec3(-0.08, -0.22, 0.06), vec3(0.54, 0.14, 0.54), 0.022);
  float terrace2 = sdRoundBox(p - vec3(0.12, 0.04, -0.08), vec3(0.36, 0.18, 0.36), 0.02);
  float towerA = sdRoundBox(p - vec3(-0.34, 0.20, 0.24), vec3(0.16, 0.34, 0.16), 0.02);
  float towerB = sdRoundBox(p - vec3(0.34, 0.14, -0.26), vec3(0.18, 0.28, 0.18), 0.02);
  float arch = sdBox(p - vec3(0.0, -0.10, 0.0), vec3(0.16, 0.22, 0.58));
  float terrain = min(min(terrace0, terrace1), min(terrace2, min(towerA, towerB)));
  terrain = max(terrain, -arch);
  float floating = sdfFloatingBlocks(p, t, 0.96);
  return min(terrain, floating);
}

// Scene 4: Interlocking Convergence Rings (Java x Bedrock x Fabric Core)
float sdfConvergenceRings(vec3 p, float t) {
  float t1 = sdTorus(p, vec2(0.76, 0.095));
  vec3 p2 = p;
  p2.yz = rot2(1.0472) * p2.yz;
  float t2 = sdTorus(p2, vec2(0.76, 0.09));
  vec3 p3 = p;
  p3.xy = rot2(1.0472) * p3.xy;
  float t3 = sdTorus(p3, vec2(0.76, 0.085));
  float core = sdOctahedron(p, 0.42 + sin(t * 0.9) * 0.025);
  return smin(min(min(t1, t2), t3), core, 0.06);
}

// Scene 5: Iconic Minecraft Block Totem (Creeper-inspired recessed cube + floating blocks)
float sdfMinecraftTotem(vec3 p, float t) {
  vec3 tp = p - vec3(0.0, 0.06 + sin(t * 0.85) * 0.04, 0.0);
  float head = sdRoundBox(tp, vec3(0.42, 0.42, 0.42), 0.028);
  // Iconic recessed eyes and mouth in front face (+Z) for crisp ASCII negative space
  float eyeL = sdBox(tp - vec3(-0.16, 0.11, 0.39), vec3(0.09, 0.09, 0.12));
  float eyeR = sdBox(tp - vec3(0.16, 0.11, 0.39), vec3(0.09, 0.09, 0.12));
  float mouthTop = sdBox(tp - vec3(0.0, -0.05, 0.39), vec3(0.095, 0.085, 0.12));
  float mouthL = sdBox(tp - vec3(-0.105, -0.17, 0.39), vec3(0.052, 0.095, 0.12));
  float mouthR = sdBox(tp - vec3(0.105, -0.17, 0.39), vec3(0.052, 0.095, 0.12));
  float cutouts = min(min(eyeL, eyeR), min(mouthTop, min(mouthL, mouthR)));
  float totem = max(head, -cutouts);

  // Stepped pixel-terrain plinth beneath
  float plinth1 = sdRoundBox(p - vec3(0.0, -0.52, 0.0), vec3(0.58, 0.08, 0.58), 0.02);
  float plinth2 = sdRoundBox(p - vec3(0.0, -0.66, 0.0), vec3(0.76, 0.07, 0.76), 0.02);
  float floating = sdfFloatingBlocks(p, t + 1.2, 1.02);
  return min(min(totem, min(plinth1, plinth2)), floating);
}

float evalSceneSDF(float idx, vec3 p, float t) {
  if (idx < 0.5) return sdfSphereOrbit(p, t);
  if (idx < 1.5) return sdfWaveManifold(p, t);
  if (idx < 2.5) return sdfTwistedToroid(p, t);
  if (idx < 3.5) return sdfVoxelMonolith(p, t);
  if (idx < 4.5) return sdfConvergenceRings(p, t);
  return sdfMinecraftTotem(p, t);
}

// Persistent peripheral Minecraft voxel blocks anchored in hero corner axes
float sdfHeroPersistentBlocks(vec3 pos, float t) {
  vec3 ur = pos - vec3(0.96, 0.68 + sin(t * 0.55) * 0.05, -0.15);
  ur.xz = rot2(0.35 + t * 0.22) * ur.xz;
  ur.xy = rot2(0.22) * ur.xy;
  float urMain = sdRoundBox(ur, vec3(0.145), 0.022);
  float urSub = sdRoundBox(ur - vec3(-0.18, -0.16, 0.14), vec3(0.082), 0.014);

  vec3 ll = pos - vec3(-0.92, -0.66 + cos(t * 0.48) * 0.05, 0.12);
  ll.xz = rot2(-0.42 - t * 0.18) * ll.xz;
  ll.yz = rot2(0.28) * ll.yz;
  float llMain = sdRoundBox(ll, vec3(0.13), 0.02);
  float llSub = sdRoundBox(ll - vec3(0.16, 0.14, -0.12), vec3(0.074), 0.012);

  return min(min(urMain, urSub), min(llMain, llSub));
}

// True geometric SDF morphing with calm 22s rotation + <=3deg pointer offset
float mapScene(vec3 pos, float t) {
  vec3 p = pos;
  // Smooth continuous 22-second rotation + subtle scroll orientation
  float rotY = t * ROT_SPEED + u_scroll * 0.35 + u_mouse.x * 0.052; // <= 3 deg
  float rotX = 0.24 + sin(t * ROT_SPEED * 0.5) * 0.14 + u_mouse.y * 0.052;
  p.xz = rot2(rotY) * p.xz;
  p.yz = rot2(rotX) * p.yz;

  // Subtle geometric twist wave during active morph transition
  if (u_dissolve > 0.001) {
    p.xz = rot2(p.y * u_dissolve * 0.42) * p.xz;
  }

  float dFrom = evalSceneSDF(u_fromScene, p, t);
  float d = dFrom;
  if (u_blend > 0.001) {
    float dTo = evalSceneSDF(u_toScene, p, t);
    d = mix(dFrom, dTo, u_blend);
  }
  if (u_heroBlocks > 0.5) {
    d = min(d, sdfHeroPersistentBlocks(pos, t));
  }
  return d;
}

vec3 calcNormal(vec3 p, float t) {
  vec2 e = vec2(0.008, 0.0);
  return normalize(vec3(
    mapScene(p + e.xyy, t) - mapScene(p - e.xyy, t),
    mapScene(p + e.yxy, t) - mapScene(p - e.yxy, t),
    mapScene(p + e.yyx, t) - mapScene(p - e.yyx, t)
  ));
}

float calcAO(vec3 p, vec3 n, float t) {
  float occ = 0.0;
  float sca = 1.0;
  for (int i = 0; i < 2; i++) {
    float h = 0.05 + 0.14 * float(i);
    float d = mapScene(p + h * n, t);
    occ += (h - d) * sca;
    sca *= 0.65;
  }
  return clamp(1.0 - 1.5 * occ, 0.2, 1.0);
}

void main() {
  // Pass 1 executes on a cols x rows FBO so each pixel represents one ASCII cell.
  vec2 cellCenter = v_uv;

  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  // Bounded <=12px equivalent pointer spatial shift
  vec2 pointerShift = u_mouse * vec2(0.018, 0.014);
  vec2 p = (cellCenter - 0.5) * 2.0 - pointerShift;
  p.x *= min(aspect, 1.85);

  float t = u_time;

  // Camera framing
  vec3 ro = vec3(0.0, 0.06, 2.85);
  vec3 rd = normalize(vec3(p.x, p.y, -1.78));

  float dist = 0.0;
  float minDist = 10.0;
  bool hit = false;

  for (int i = 0; i < 28; i++) {
    vec3 pos = ro + rd * dist;
    float d = mapScene(pos, t);
    minDist = min(minDist, d);
    if (d < 0.01) {
      hit = true;
      break;
    }
    if (dist > 5.0) break;
    dist += d * 0.92;
  }

  float lum = 0.0;
  float cyanWeight = 0.0;
  float indigoWeight = 0.0;
  float orangeWeight = 0.0;

  if (hit) {
    vec3 pos = ro + rd * dist;
    vec3 n = calcNormal(pos, t);
    float ao = calcAO(pos, n, t);

    vec3 keyLight = normalize(vec3(0.62, 0.74, 0.56));
    vec3 fillLight = normalize(vec3(-0.72, -0.25, 0.45));
    float diff = max(dot(n, keyLight), 0.0);
    float fill = max(dot(n, fillLight), 0.0) * 0.34;
    float fresnel = pow(1.0 - max(dot(n, -rd), 0.0), 2.2);
    vec3 halfVec = normalize(keyLight - rd);
    float spec = pow(max(dot(n, halfVec), 0.0), 18.0) * 0.45;
    float depthAtten = clamp(1.18 - dist * 0.19, 0.35, 1.0);

    // Contour bands add subtle computational texture across curvature
    float bands = 0.88 + 0.12 * sin(pos.y * 14.0 + pos.x * 6.0);
    lum = (0.14 + diff * 0.72 + fill + fresnel * 0.48 + spec) * ao * depthAtten * bands;

    // Color emerges structurally from surface orientation and depth
    cyanWeight = clamp(fresnel * 0.85 + max(n.x, 0.0) * 0.38, 0.0, 1.0);
    indigoWeight = clamp(max(-n.x, 0.0) * 0.65 * (0.4 + fresnel * 0.6), 0.0, 1.0);
    orangeWeight = clamp(spec * 1.45 + max(n.y, 0.0) * fresnel * 0.42, 0.0, 1.0);
  } else {
    // Crisp sparse atmospheric distance field halo (preserves generous negative space)
    float aura = exp(-minDist * 5.2) * 0.24;
    float contourRing = smoothstep(0.06, 0.0, abs(fract(minDist * 3.5) - 0.5)) * exp(-minDist * 3.4) * 0.16;
    lum = aura + contourRing;
    cyanWeight = 0.72;
    indigoWeight = smoothstep(0.0, 0.8, -p.x) * 0.38;
  }

  lum *= u_brightness;

  // Optional readable safe zone for background hero overlays
  if (u_safeZone > 0.5 && u_safeZone < 1.5) {
    float dx = (cellCenter.x - 0.24) / 0.34;
    float dy = (cellCenter.y - 0.52) / 0.38;
    float mask = smoothstep(0.15, 1.25, length(vec2(dx, dy)));
    lum *= mix(0.22, 1.0, mask);
  } else if (u_safeZone >= 1.5 && u_safeZone < 2.5) {
    float mask = smoothstep(0.15, 1.25, length((cellCenter - 0.5) * vec2(1.4, 1.6)));
    lum *= mix(0.28, 1.0, mask);
  } else if (u_safeZone >= 2.5) {
    float dx = (cellCenter.x - 0.76) / 0.34;
    float dy = (cellCenter.y - 0.52) / 0.38;
    float mask = smoothstep(0.15, 1.25, length(vec2(dx, dy)));
    lum *= mix(0.24, 1.0, mask);
  }

  float clampedLum = clamp(lum, 0.0, 1.0);
  if (clampedLum < 0.045) {
    gl_FragColor = vec4(0.0);
    return;
  }

  // Structural Mercury 2 palette blending
  vec3 inkColor = u_baseTint;
  inkColor = mix(inkColor, u_accentTint, clamp(cyanWeight * 0.68, 0.0, 0.75));
  inkColor = mix(inkColor, u_indigoTint, clamp(indigoWeight * 0.55, 0.0, 0.55));
  inkColor = mix(inkColor, u_orangeTint, clamp(orangeWeight * 0.72, 0.0, 0.72));

  float intensity = smoothstep(0.045, 0.96, clampedLum);
  vec3 finalColor = u_lightMode > 0.5
    ? inkColor
    : inkColor * (0.58 + 0.42 * intensity);

  // Store unpremultiplied ink color in RGB and quantized cell luminance in A.
  gl_FragColor = vec4(finalColor, clampedLum);
}
`;

export const ASCII_FRAGMENT_SHADER = ASCII_FIELD_FRAGMENT_SHADER;

export const ASCII_COMPOSITE_FRAGMENT_SHADER = `
precision mediump float;

varying vec2 v_uv;

uniform sampler2D u_fieldTex;
uniform sampler2D u_atlas;
uniform float u_glyphCount;
uniform vec2 u_grid;
uniform float u_lightMode;

void main() {
  vec2 cellCoord = min(floor(v_uv * u_grid), u_grid - 1.0);
  vec2 cellUV = fract(v_uv * u_grid);
  vec2 cellSampleUV = (cellCoord + 0.5) / u_grid;

  vec4 cell = texture2D(u_fieldTex, cellSampleUV);
  float clampedLum = cell.a;
  if (clampedLum < 0.045) {
    gl_FragColor = vec4(0.0);
    return;
  }

  // Stable glyph quantization (zero random per-frame flicker)
  float glyphIndex = floor(clampedLum * (u_glyphCount - 0.001));
  float atlasU = (glyphIndex + clamp(cellUV.x, 0.02, 0.98)) / u_glyphCount;
  float atlasV = 1.0 - clamp(cellUV.y, 0.02, 0.98);
  float glyphAlpha = texture2D(u_atlas, vec2(atlasU, atlasV)).a;

  float intensity = smoothstep(0.045, 0.96, clampedLum);
  float coverage = smoothstep(0.08, 0.82, glyphAlpha);
  float alpha = clamp(coverage * (u_lightMode > 0.5 ? (0.48 + 0.52 * intensity) : (0.36 + 0.64 * intensity)), 0.0, 1.0);

  // Premultiplied alpha output so empty cell pixels remain 100% transparent
  gl_FragColor = vec4(cell.rgb * alpha, alpha);
}
`;
