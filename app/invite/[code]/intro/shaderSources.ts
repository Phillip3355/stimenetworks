/**
 * GLSL ES 3.00 shader suite implementing an authentic Minecraft + BSL/Complementary
 * Shaders visual pipeline:
 *  - Real 1024x1024 3x3 PCF moonlight shadow map (with swaying cherry leaf cutouts)
 *  - Procedural night sky with twilight aurora, square pixelated Moon + halo,
 *    twinkling Minecraft stars, and Complementary Reimagined blocky clouds
 *  - Crisp 16x16 NEAREST voxel shading with per-vertex AO, 5 flickering warm
 *    Lantern point lights, dynamic Beacon light, Cherry Leaf SSS, and IntegratedPBR specular
 *  - Animated Fresnel shader water + cascading cliff waterfall with foam
 *  - Dual-layer rotating Minecraft Beacon beam
 *  - 3D falling cherry petals, fireflies, waterfall mist, and beacon charge sparks
 *  - Dual-pass separable Gaussian HDR Bloom + ACES Filmic Tone Mapping
 */

export const FULLSCREEN_VS = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  // Single overshooting fullscreen triangle (zero VBO required)
  vec2 pos = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = pos;
  gl_Position = vec4(pos * 2.0 - 1.0, 0.0, 1.0);
}
`;

// ── 1. Moonlight Shadow Depth Pass (static pre-baked shadow map — zero shadow strobe/flicker!) ──
export const SHADOW_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in float aAo;
layout(location = 4) in float aFlag;

uniform mat4 uLightVP;

out vec2 vUv;
out float vFlag;

void main() {
  vUv = aUv;
  vFlag = aFlag;
  gl_Position = uLightVP * vec4(aPos, 1.0);
}
`;

export const SHADOW_FS = `#version 300 es
precision highp float;

in vec2 vUv;
in float vFlag;

uniform sampler2D uAlbedoAtlas;

void main() {
  // Cutout cherry leaves / chains / vines cast crisp dappled shadows!
  if (vFlag > 0.5 && vFlag < 2.5) {
    float a = texture(uAlbedoAtlas, vUv).a;
    if (a < 0.45) discard;
  }
}
`;

// ── 2. BSL / Complementary Night Skybox (Stars + Square Moon + Aurora + Blocky Clouds) ──
export const SKY_FS = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform mat4 uInvViewProj;
uniform vec3 uCameraPos;
uniform vec3 uMoonDir;
uniform float uTime;
uniform float uBeaconPower;
uniform float uHdrEncode;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float noise2D(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise2D(p);
    p *= 2.05;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 ndc = vUv * 2.0 - 1.0;
  vec4 nearP = uInvViewProj * vec4(ndc, -1.0, 1.0);
  vec4 farP = uInvViewProj * vec4(ndc, 1.0, 1.0);
  vec3 dir = normalize(farP.xyz / farP.w - nearP.xyz / nearP.w);

  vec3 moonDir = normalize(uMoonDir);

  // BSL / Complementary true starry midnight twilight gradient (physically linear!)
  float h = dir.y;
  vec3 zenithCol = vec3(0.0025, 0.0065, 0.022);
  vec3 midSkyCol = vec3(0.0075, 0.0195, 0.052);
  vec3 horizonCol = vec3(0.019, 0.050, 0.108);
  vec3 voidCol = vec3(0.0025, 0.007, 0.020);

  vec3 sky;
  if (h >= 0.0) {
    float t1 = smoothstep(0.0, 0.24, h);
    float t2 = smoothstep(0.18, 0.78, h);
    sky = mix(horizonCol, midSkyCol, t1);
    sky = mix(sky, zenithCol, t2);
  } else {
    sky = mix(horizonCol, voidCol, smoothstep(0.0, 0.36, -h));
  }

  // Subtle Complementary Shaders Night Aurora Ribbon (luminous emerald-cyan wisps)
  if (h > 0.02) {
    vec2 auUv = dir.xz / (h + 0.36);
    float ribbon = sin(auUv.x * 1.4 + uTime * 0.14 + fbm(auUv * 0.8 + uTime * 0.05) * 3.0);
    float band = exp(-abs(ribbon) * 4.5) * smoothstep(0.04, 0.32, h) * smoothstep(0.90, 0.28, h);
    float shimmer = 0.6 + 0.4 * noise2D(auUv * 2.4 - vec2(0.0, uTime * 0.12));
    vec3 auroraCol = mix(vec3(0.04, 0.48, 0.52), vec3(0.14, 0.68, 0.44), smoothstep(-0.8, 1.2, auUv.x));
    sky += auroraCol * band * shimmer * (0.11 + uBeaconPower * 0.08);
  }

  // Crisp pixelated Minecraft night stars (delicate sparkling square stars)
  vec3 ad = abs(dir);
  vec2 starProj;
  if (ad.y >= ad.x && ad.y >= ad.z) {
    starProj = dir.xz / max(0.001, ad.y);
  } else if (ad.x >= ad.z) {
    starProj = dir.yz / max(0.001, ad.x) + vec2(7.3, 1.9);
  } else {
    starProj = dir.xy / max(0.001, ad.z) + vec2(3.1, 11.7);
  }
  vec2 starGrid = starProj * 112.0;
  vec2 cell = floor(starGrid);
  vec2 local = fract(starGrid) - 0.5;
  float rStar = hash21(cell);
  if (rStar > 0.974) {
    float size = mix(0.14, 0.30, fract(rStar * 73.1));
    float inSquare = step(abs(local.x), size) * step(abs(local.y), size);
    float twinkle = 0.62 + 0.38 * sin(uTime * (1.8 + fract(rStar * 19.3) * 2.6) + rStar * 90.0);
    float horizonFade = smoothstep(0.01, 0.15, abs(h));
    vec3 starTint = mix(vec3(0.75, 0.88, 1.0), vec3(1.0, 0.94, 0.80), fract(rStar * 37.7));
    float starBright = smoothstep(0.974, 0.998, rStar) * 1.65 * twinkle * horizonFade;
    sky += starTint * inSquare * starBright * (h > 0.0 ? 1.0 : 0.48);
  }

  // Authentic Square Minecraft Moon + BSL Volumetric Moonlight Glow!
  vec3 moonRight = normalize(cross(vec3(0.0, 1.0, 0.0), moonDir));
  vec3 moonUp = normalize(cross(moonDir, moonRight));
  float moonDot = dot(dir, moonDir);

  // Soft wide atmospheric BSL moon halo
  float haloTight = pow(max(0.0, moonDot), 48.0) * 0.42;
  float haloWide = pow(max(0.0, moonDot), 8.0) * 0.11;
  sky += vec3(0.32, 0.54, 0.96) * (haloTight + haloWide);

  if (moonDot > 0.94) {
    vec2 mCoord = vec2(dot(dir, moonRight), dot(dir, moonUp)) / max(0.001, moonDot);
    float moonHalf = 0.056; // Exact classic Minecraft square moon angular scale
    if (abs(mCoord.x) < moonHalf && abs(mCoord.y) < moonHalf) {
      vec2 mUv = (mCoord / moonHalf) * 0.5 + 0.5;
      vec2 mPx = floor(mUv * 8.0); // Authentic 8x8 pixel-art moon craters!
      float crater = hash21(mPx + vec2(13.0, 7.0));
      float rim = step(0.5, mPx.x) * step(mPx.x, 6.5) * step(0.5, mPx.y) * step(mPx.y, 6.5);
      vec3 moonCol = mix(vec3(0.42, 0.56, 0.78), vec3(0.98, 1.0, 1.0), smoothstep(0.22, 0.72, crater));
      moonCol = mix(moonCol * 0.80, moonCol, rim);
      // Balanced HDR radiance: keeps crisp pixelated craters visible inside a silky BSL halo!
      sky = moonCol * 1.85;
    }
  }

  // Complementary Reimagined Volumetric-Style Blocky Clouds (high ceiling + faint abyss clouds below)
  if (h > 0.03) {
    float tPlane = (28.0 - uCameraPos.y) / max(0.03, h);
    if (tPlane > 0.0 && tPlane < 420.0) {
      vec2 hitXZ = uCameraPos.xz + dir.xz * tPlane + vec2(uTime * 0.75, uTime * 0.22);
      vec2 blockPos = floor(hitXZ / 4.2);
      float cMask = fbm(blockPos * 0.16);
      float cloud = smoothstep(0.53, 0.63, cMask);
      if (cloud > 0.01) {
        float cLit = fbm((blockPos + moonDir.xz * 1.4) * 0.16);
        float rimLight = clamp((cMask - cLit) * 3.2 + 0.5, 0.0, 1.0);
        float fadeDist = exp(-tPlane * 0.0055) * smoothstep(0.03, 0.20, h);
        vec3 cloudDark = vec3(0.014, 0.030, 0.068);
        vec3 cloudLit = vec3(0.095, 0.175, 0.340);
        vec3 cloudCol = mix(cloudDark, cloudLit, rimLight);
        float beaconDist = length((uCameraPos.xz + dir.xz * tPlane) - vec2(0.5, 0.5));
        cloudCol += vec3(0.08, 0.58, 0.56) * exp(-beaconDist * 0.055) * uBeaconPower * 0.65;
        sky = mix(sky, cloudCol, cloud * fadeDist * 0.78);
      }
    }
  } else if (h < -0.05) {
    float tLow = (-26.0 - uCameraPos.y) / min(-0.05, h);
    if (tLow > 0.0 && tLow < 420.0) {
      vec2 lowXZ = uCameraPos.xz + dir.xz * tLow + vec2(uTime * 0.45, -uTime * 0.15);
      vec2 blockLow = floor(lowXZ / 5.5);
      float lowMask = smoothstep(0.55, 0.67, fbm(blockLow * 0.14 + vec2(4.2, 9.1)));
      float fadeLow = exp(-tLow * 0.0065) * smoothstep(-0.05, -0.25, h);
      vec3 lowCol = vec3(0.018, 0.042, 0.088);
      sky = mix(sky, lowCol, lowMask * fadeLow * 0.55);
    }
  }

  fragColor = vec4(sky * uHdrEncode, 1.0);
}
`;

// ── 3. Main Voxel & Foliage BSL/Complementary Shader Pass ──
export const VOXEL_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in float aAo;
layout(location = 4) in float aFlag;

uniform mat4 uViewProj;
uniform mat4 uLightVP;
uniform vec3 uMoonDir;
uniform float uTime;

out vec3 vWorldPos;
out vec3 vNormal;
out vec2 vUv;
out float vAo;
out float vFlag;
out vec4 vShadowCoord;

void main() {
  vec3 pos = aPos;
  // Authentic BSL / Complementary Shaders gentle wind sway on outer Cherry Leaves & Grass tips
  // (aFlag == 0.75 stays anchored so vertices touching logs or ground NEVER clip or Z-fight!)
  if (aFlag > 0.9 && aFlag < 2.5) {
    float amp = aFlag < 1.5 ? 0.026 : 0.038;
    float phase = uTime * 1.85 + pos.x * 1.15 + pos.z * 0.95 + pos.y * 0.6;
    pos.x += sin(phase) * amp;
    pos.z += cos(phase * 0.85) * amp * 0.7;
    if (aFlag < 1.5) {
      pos.y += sin(phase * 0.7 + 1.3) * 0.012;
    }
  }

  vWorldPos = pos;
  vNormal = aNormal;
  vUv = aUv;
  vAo = aAo;
  vFlag = aFlag;
  // Evaluate shadows from unswayed aPos + moon-direction bias -> zero self-shadow shimmer or acne!
  vec3 shadowBiasPos = aPos + normalize(uMoonDir) * 0.065 + aNormal * 0.028;
  vShadowCoord = uLightVP * vec4(shadowBiasPos, 1.0);
  gl_Position = uViewProj * vec4(pos, 1.0);
}
`;

export const VOXEL_FS = `#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vNormal;
in vec2 vUv;
in float vAo;
in float vFlag;
in vec4 vShadowCoord;

out vec4 fragColor;

uniform sampler2D uAlbedoAtlas;
uniform sampler2D uPbrAtlas;
uniform sampler2D uShadowMap;
uniform vec3 uCameraPos;
uniform vec3 uMoonDir;
uniform vec3 uLanterns[6];
uniform vec3 uBeaconPos;
uniform float uBeaconPower;
uniform float uTime;
uniform float uIsCutout;
uniform float uIsTranslucent;
uniform float uHdrEncode;

float sampleShadowPCF(vec4 sc, float ndotl) {
  vec3 proj = sc.xyz / sc.w * 0.5 + 0.5;
  if (proj.x < 0.0 || proj.x > 1.0 || proj.y < 0.0 || proj.y > 1.0 || proj.z > 1.0) {
    return 1.0;
  }
  float bias = max(0.0018, 0.0045 * (1.0 - max(0.0, ndotl)));
  vec2 texel = 1.0 / vec2(textureSize(uShadowMap, 0));
  float lit = 0.0;
  for (int x = -1; x <= 1; x++) {
    for (int y = -1; y <= 1; y++) {
      float d = texture(uShadowMap, proj.xy + vec2(float(x), float(y)) * texel * 1.25).r;
      lit += (proj.z - bias <= d) ? 1.0 : 0.0;
    }
  }
  return lit / 9.0;
}

void main() {
  vec4 texAlbedo = texture(uAlbedoAtlas, vUv);
  if (uIsCutout > 0.5 && texAlbedo.a < 0.45) {
    discard;
  }

  vec4 texPbr = texture(uPbrAtlas, vUv);
  float smoothness = texPbr.r;
  float metallic = clamp((texPbr.g - 0.502) * 2.01, 0.0, 1.0);
  float emissive = texPbr.b;
  float sss = clamp((0.502 - texPbr.g) * 2.01, 0.0, 1.0);

  // Convert sRGB pixel art to linear light space for physically pleasing shader lighting
  vec3 albedo = pow(texAlbedo.rgb, vec3(2.2));

  vec3 N = normalize(vNormal);
  if (!gl_FrontFacing) {
    N = -N;
  }
  vec3 V = normalize(uCameraPos - vWorldPos);
  vec3 Lmoon = normalize(uMoonDir);

  // ── 1. BSL / Complementary Cool Night Hemisphere Ambient (true dramatic midnight depth!) ──
  float hemi = N.y * 0.5 + 0.5;
  vec3 skyAmb = vec3(0.028, 0.056, 0.125);
  vec3 groundAmb = vec3(0.010, 0.020, 0.048);
  // Subtle Minecraft directional face contrast (classic crisp block readability)
  float faceShade = abs(N.x) * 0.84 + abs(N.z) * 0.92 + max(0.0, N.y) * 1.08 + max(0.0, -N.y) * 0.62;
  vec3 ambient = mix(groundAmb, skyAmb, hemi) * faceShade * vAo;

  // ── 2. Moonlight Directional Lighting + 3x3 PCF Soft Shadows + Subsurface Scattering ──
  float ndotl = dot(N, Lmoon);
  float shadow = sampleShadowPCF(vShadowCoord, ndotl);
  float effShadow = mix(shadow, max(shadow, 0.30), sss * 0.55);
  float diffuseMoon = max(0.0, ndotl);
  if (sss > 0.1) {
    float wrapDiff = max(0.0, (ndotl + 0.50) / 1.50);
    diffuseMoon = mix(diffuseMoon, wrapDiff, sss * 0.68);
  }
  // Crisp cool silver-sapphire moonlight so shadowed crevices & warm lanterns pop dramatically!
  vec3 moonColor = vec3(0.22, 0.36, 0.68) * 0.92;
  vec3 directMoon = moonColor * diffuseMoon * effShadow;

  // Backlit Moonlight SSS rim glow through Cherry Blossoms
  float backMoon = pow(clamp(dot(V, -Lmoon), 0.0, 1.0), 3.0) * sss * (0.35 + 0.65 * effShadow);
  vec3 sssMoon = vec3(0.85, 0.52, 0.72) * backMoon * 0.38;

  // IntegratedPBR Specular Highlight from Moon (gleaming on Iron Blocks, wet Mossy Cobble, Glass!)
  vec3 Hmoon = normalize(Lmoon + V);
  float specPow = mix(12.0, 96.0, smoothness);
  float specMoon = pow(max(0.0, dot(N, Hmoon)), specPow) * smoothness * effShadow;
  vec3 specTint = mix(vec3(0.55, 0.74, 1.0), albedo * 1.25, metallic);
  vec3 specular = specTint * specMoon * (0.24 + metallic * 0.78);

  // ── 3. Warm Flickering Minecraft Lanterns (0..4) + Cozy Campfire Hearth (5) ──
  vec3 blockLight = vec3(0.0);
  for (int i = 0; i < 6; i++) {
    vec3 toLight = uLanterns[i] - vWorldPos;
    float dist = length(toLight);
    if (dist < 12.0) {
      vec3 L = toLight / max(0.001, dist);
      float rawDot = dot(N, L);
      float wrap = mix(0.25, 0.82, sss);
      float ndl = max(0.0, (rawDot + wrap) / (1.0 + wrap));
      float atten = 1.0 / (1.0 + 0.16 * dist + 0.12 * dist * dist);
      atten *= smoothstep(12.0, 6.0, dist);
      float isFire = step(4.5, float(i));
      float flkSpeed = mix(4.6 + float(i) * 1.1, 7.6, isFire);
      float flicker = mix(0.96, 0.92, isFire)
                    + mix(0.04, 0.08, isFire) * sin(uTime * flkSpeed + float(i) * 2.1);
      // Warm BSL golden lantern light vs deeper cozy hearth-orange campfire glow!
      vec3 baseLightCol = mix(vec3(1.0, 0.50, 0.15) * 3.85, vec3(1.0, 0.38, 0.09) * 4.55, isFire);
      vec3 lanternCol = baseLightCol * flicker;
      blockLight += lanternCol * ndl * atten * (0.32 + 0.68 * vAo);

      // Warm lantern/campfire glow shining UP through the translucent pink Cherry Blossoms!
      if (sss > 0.2) {
        blockLight += mix(vec3(1.0, 0.46, 0.26), vec3(1.0, 0.36, 0.16), isFire) * sss * atten * 1.05 * flicker;
      }

      // Warm metallic/wet specular glint
      vec3 H = normalize(L + V);
      float sp = pow(max(0.0, dot(N, H)), mix(14.0, 72.0, smoothness)) * smoothness * atten;
      specular += mix(vec3(1.0, 0.66, 0.28), albedo, metallic) * sp * (0.35 + metallic * 0.75);
    }
  }

  // ── 4. Dynamic Cyan-Emerald Beacon Illumination (Core + Vertical Shaft Light) ──
  // Always a faint living shimmer when dormant (0.14), surging dramatically on ignition!
  float bStrength = 0.16 + uBeaconPower * 2.85;
  // Light originates both from the Beacon crystal and rises upward along the ignited shaft!
  vec3 closestBeamPt = vec3(
    uBeaconPos.x,
    clamp(vWorldPos.y, uBeaconPos.y, uBeaconPos.y + uBeaconPower * 14.0),
    uBeaconPos.z
  );
  vec3 toBeacon = closestBeamPt - vWorldPos;
  float bDist = length(toBeacon);
  if (bDist < 16.0) {
    vec3 Lb = toBeacon / max(0.001, bDist);
    float bWrap = mix(0.28, 0.8, sss);
    float bNdl = max(0.0, (dot(N, Lb) + bWrap) / (1.0 + bWrap));
    float bAtten = 1.0 / (1.0 + 0.16 * bDist + 0.095 * bDist * bDist);
    bAtten *= smoothstep(16.0, 7.0, bDist);
    vec3 beaconCol = mix(vec3(0.12, 0.88, 0.88), vec3(0.32, 1.0, 0.86), uBeaconPower * 0.5);
    blockLight += beaconCol * bNdl * bAtten * bStrength * (0.4 + 0.6 * vAo);

    // Radiant metallic cyan reflection on the 3x3 Iron Pyramid & Cherry Blossoms!
    vec3 Hb = normalize(Lb + V);
    float bSpec = pow(max(0.0, dot(N, Hb)), mix(14.0, 88.0, smoothness)) * smoothness * bAtten * bStrength;
    specular += mix(beaconCol, albedo * 1.2 + beaconCol * 0.4, metallic) * bSpec * (0.42 + metallic * 0.95);
  }

  // ── 5. Combine Diffuse + Specular + Emissive HDR Radiance ──
  vec3 lit = albedo * (ambient + directMoon + blockLight) + sssMoon * albedo + specular;

  // Emissive materials (Lantern Flame, Beacon Nether Star, Glow-berries) drive HDR Bloom!
  if (emissive > 0.02) {
    float emMult = 2.4;
    if (vFlag > 2.5 && vFlag < 3.5) {
      // Beacon Nether Star core pulses dramatically as it charges and ignites!
      float pulse = 0.88 + 0.12 * sin(uTime * 5.0);
      emMult = mix(1.85, 5.4, uBeaconPower) * pulse;
    } else if (vFlag > 3.5 && vFlag < 4.5) {
      // Lantern flame warm HDR core
      float flk = 0.94 + 0.06 * sin(uTime * 6.4 + vWorldPos.x * 3.0);
      emMult = 3.25 * flk;
    }
    lit += albedo * emissive * emMult;
  }

  // Translucent Beacon Glass Fresnel + Aqua Rim Shine
  float alpha = texAlbedo.a;
  if (uIsTranslucent > 0.5) {
    float fresnel = pow(1.0 - max(0.0, dot(N, V)), 2.5);
    lit += vec3(0.32, 0.95, 0.98) * (fresnel * (0.55 + uBeaconPower * 1.35));
    alpha = clamp(texAlbedo.a + fresnel * 0.32, 0.16, 0.94);
  }

  // Atmospheric Night Perspective Fog (blends floating distant rocks gently into twilight sky)
  float camDist = length(uCameraPos - vWorldPos);
  float fog = 1.0 - exp(-pow(max(0.0, camDist - 15.0) * 0.022, 1.45));
  vec3 fogCol = vec3(0.012, 0.032, 0.072);
  lit = mix(lit, fogCol, clamp(fog, 0.0, 0.72));

  fragColor = vec4(lit * uHdrEncode, alpha);
}
`;

// ── 4. BSL / Complementary Animated Shader Water & Cascading Waterfall ──
export const WATER_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in float aIsWaterfall;

uniform mat4 uViewProj;
uniform float uTime;

out vec3 vWorldPos;
out vec3 vNormal;
out vec2 vUv;
out float vIsWaterfall;

void main() {
  vec3 pos = aPos;
  // Gentle vertical wave bob on horizontal spring pool surface
  if (aIsWaterfall < 0.5) {
    pos.y += sin(pos.x * 2.4 + uTime * 2.1) * 0.018 + cos(pos.z * 2.8 - uTime * 1.7) * 0.015;
  }
  vWorldPos = pos;
  vNormal = aNormal;
  vUv = aUv;
  vIsWaterfall = aIsWaterfall;
  gl_Position = uViewProj * vec4(pos, 1.0);
}
`;

export const WATER_FS = `#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vNormal;
in vec2 vUv;
in float vIsWaterfall;

out vec4 fragColor;

uniform vec3 uCameraPos;
uniform vec3 uMoonDir;
uniform vec3 uLanterns[6];
uniform vec3 uBeaconPos;
uniform float uBeaconPower;
uniform float uTime;
uniform float uHdrEncode;

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.5);
  return fract(p.x * p.y);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(uCameraPos - vWorldPos);
  vec3 Lmoon = normalize(uMoonDir);

  if (vIsWaterfall < 0.5) {
    // ── Horizontal Spring Pool: Complementary Reimagined Animated Ripple Water! ──
    // Blend smooth wave swells + subtle pixel-quantized Minecraft water shimmer
    vec2 flowUv = vUv * 2.2 - vec2(0.0, uTime * 0.55);
    vec2 pixUv = floor(flowUv * 8.0) / 8.0;
    float w1 = noise2(flowUv * 1.8 + vec2(uTime * 0.35, -uTime * 0.45));
    float w2 = noise2(pixUv * 2.4 - vec2(uTime * 0.25, uTime * 0.65));
    float waveH = w1 * 0.62 + w2 * 0.38;

    vec3 rippleN = normalize(vec3(
      (noise2(flowUv * 2.3 + vec2(0.18, 0.0)) - w1) * 0.55,
      1.0,
      (noise2(flowUv * 2.3 + vec2(0.0, 0.18)) - w1) * 0.55
    ));

    float fresnel = 0.08 + 0.78 * pow(1.0 - max(0.0, dot(rippleN, V)), 3.6);
    vec3 deepWater = vec3(0.008, 0.038, 0.068);
    vec3 shallowCaustic = vec3(0.020, 0.095, 0.135) * (0.65 + 0.65 * waveH);
    vec3 skyReflect = mix(vec3(0.014, 0.036, 0.088), vec3(0.14, 0.28, 0.56), pow(max(0.0, dot(reflect(-V, rippleN), Lmoon)), 5.0));

    vec3 col = mix(deepWater + shallowCaustic * 0.55, skyReflect, fresnel);

    // Crisp moonlight sparkle across water ripples
    vec3 Hmoon = normalize(Lmoon + V);
    float moonSparkle = pow(max(0.0, dot(rippleN, Hmoon)), 128.0);
    col += vec3(0.62, 0.82, 1.0) * moonSparkle * 1.9;

    // Warm golden reflection from nearby lanterns & campfire
    for (int i = 0; i < 6; i++) {
      vec3 toL = uLanterns[i] - vWorldPos;
      float d = length(toL);
      if (d < 9.5) {
        vec3 L = toL / max(0.001, d);
        float atten = 1.0 / (1.0 + 0.28 * d * d);
        vec3 H = normalize(L + V);
        float sp = pow(max(0.0, dot(rippleN, H)), 48.0);
        col += vec3(1.0, 0.52, 0.16) * (atten * 0.38 + sp * atten * 2.4);
      }
    }

    // Dynamic radiant cyan reflection when Beacon ignites!
    vec3 toB = (uBeaconPos + vec3(0.0, 2.0, 0.0)) - vWorldPos;
    float db = length(toB);
    vec3 Lb = toB / max(0.001, db);
    float bAtt = 1.0 / (1.0 + 0.10 * db * db);
    vec3 Hb = normalize(Lb + V);
    col += vec3(0.14, 0.92, 0.88) * (bAtt * 0.26 + pow(max(0.0, dot(rippleN, Hb)), 42.0) * bAtt * 1.8) * (0.12 + uBeaconPower * 1.45);

    float alpha = clamp(0.64 + fresnel * 0.28, 0.60, 0.90);
    fragColor = vec4(col * uHdrEncode, alpha);
  } else {
    // ── Cascading Cliff Waterfall: Nocturnal Rushing Foam Streaks + Mist Dissolve! ──
    vec2 wfUv = vec2(vUv.x * 4.0, vUv.y * 1.35 - uTime * 3.4);
    float streak1 = noise2(vec2(floor(wfUv.x * 3.0) / 3.0, wfUv.y * 1.6));
    float streak2 = noise2(vec2(wfUv.x * 2.4, wfUv.y * 3.1 - uTime * 1.2));
    float foam = smoothstep(0.46, 0.84, streak1 * 0.58 + streak2 * 0.42);
    float lipFoam = exp(-vUv.y * 0.85) * 0.60;
    float edgeFoam = smoothstep(0.32, 0.5, abs(vUv.x - 0.5)) * 0.42;
    float totalFoam = clamp(foam + lipFoam + edgeFoam, 0.0, 1.0);

    vec3 bodyCol = vec3(0.028, 0.115, 0.215);
    vec3 foamCol = vec3(0.38, 0.68, 0.88);
    vec3 col = mix(bodyCol, foamCol, totalFoam);

    col *= (0.68 + 0.42 * max(0.0, dot(N, Lmoon)));
    col += vec3(0.18, 0.92, 0.88) * uBeaconPower * (0.24 + totalFoam * 0.35);
    col += vec3(1.0, 0.56, 0.20) * exp(-length(vWorldPos - uLanterns[4]) * 0.34) * 0.42;

    float bottomFade = smoothstep(10.0, 5.2, vUv.y);
    float alpha = clamp((0.58 + totalFoam * 0.32) * bottomFade, 0.0, 0.90);
    if (alpha < 0.01) discard;
    fragColor = vec4(col * uHdrEncode, alpha);
  }
}
`;

// ── 5. Iconic Dual-Layer Rotating Minecraft Beacon Beam ──
export const BEAM_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;

uniform mat4 uViewProj;
uniform vec3 uBeaconPos;
uniform float uTime;
uniform float uBeamHeight;
uniform float uBeamRadius;
uniform float uSpinSpeed;

out vec3 vNormal;
out vec2 vUv;
out float vHeightFrac;
out vec3 vWorldPos;

void main() {
  float ang = uTime * uSpinSpeed;
  float c = cos(ang);
  float s = sin(ang);

  vec3 local = aPos;
  local.x *= uBeamRadius;
  local.z *= uBeamRadius;
  local.y *= uBeamHeight;

  vec3 rot = vec3(
    local.x * c - local.z * s,
    local.y,
    local.x * s + local.z * c
  );
  vec3 rotN = vec3(
    aNormal.x * c - aNormal.z * s,
    aNormal.y,
    aNormal.x * s + aNormal.z * c
  );

  vWorldPos = uBeaconPos + rot;
  vNormal = normalize(rotN);
  vUv = aUv;
  vHeightFrac = aPos.y;
  gl_Position = uViewProj * vec4(vWorldPos, 1.0);
}
`;

export const BEAM_FS = `#version 300 es
precision highp float;

in vec3 vNormal;
in vec2 vUv;
in float vHeightFrac;
in vec3 vWorldPos;

out vec4 fragColor;

uniform vec3 uCameraPos;
uniform float uTime;
uniform float uBeamIntensity;
uniform float uIsOuter;
uniform float uHdrEncode;

void main() {
  vec3 V = normalize(uCameraPos - vWorldPos);
  vec3 N = normalize(vNormal);
  float facing = abs(dot(N, V));

  // Upward-scrolling Minecraft crystal energy ripples along the beam shaft
  float scroll = sin(vWorldPos.y * 1.45 - uTime * 9.5) * 0.5 + 0.5;
  float fine = sin(vWorldPos.y * 4.2 - uTime * 16.0 + vUv.x * 6.283) * 0.5 + 0.5;
  float baseFade = smoothstep(0.0, 0.04, vHeightFrac);
  float topFade = smoothstep(1.0, 0.72, vHeightFrac);

  vec3 col;
  float alpha;
  if (uIsOuter < 0.5) {
    // Blazing HDR white-cyan inner core prism
    col = mix(vec3(0.45, 2.4, 2.35), vec3(2.4, 3.6, 3.5), 0.55 + 0.45 * scroll);
    alpha = (0.72 + 0.28 * facing) * baseFade * topFade * uBeamIntensity;
  } else {
    // Translucent turquoise-emerald swirling energy sheath
    float edgeSoft = pow(facing, 0.65);
    col = mix(vec3(0.14, 1.35, 1.18), vec3(0.32, 1.85, 1.25), fine * 0.6 + scroll * 0.4);
    alpha = edgeSoft * (0.28 + 0.22 * scroll) * baseFade * topFade * uBeamIntensity;
  }

  fragColor = vec4(col * alpha * uHdrEncode, alpha);
}
`;

// ── 6. 3D Depth-Tested GPU Particles (Cherry Petals, Fireflies, Mist, Beacon Sparks) ──
export const PARTICLE_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec4 aColor;
layout(location = 2) in float aSize;
layout(location = 3) in float aType;

uniform mat4 uViewProj;
uniform float uPointScale;

out vec4 vColor;
out float vType;

void main() {
  vec4 clip = uViewProj * vec4(aPos, 1.0);
  gl_Position = clip;
  float dist = max(1.2, clip.w);
  gl_PointSize = clamp((aSize * uPointScale) / dist, 1.5, 22.0);
  vColor = aColor;
  vType = aType;
}
`;

export const PARTICLE_FS = `#version 300 es
precision highp float;

in vec4 vColor;
in float vType;

out vec4 fragColor;

uniform float uTime;
uniform float uHdrEncode;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;

  if (vType < 0.5) {
    // Type 0: Crisp pixelated Minecraft 1.20 Falling Cherry Blossom Petal!
    // Rotated little 2x3 sakura pixel petal shape
    float ang = uTime * 1.4 + vColor.a * 12.0;
    float c = cos(ang);
    float s = sin(ang);
    vec2 rp = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
    if (abs(rp.x) > 0.72 || abs(rp.y) > 0.48) discard;
    float tip = smoothstep(-0.5, 0.6, rp.x);
    vec3 col = mix(vColor.rgb * 0.85, vColor.rgb * 1.22, tip);
    fragColor = vec4(col * uHdrEncode, vColor.a);
  } else if (vType < 1.5) {
    // Type 1: Warm glowing lantern firefly / golden mote (soft radial HDR glow)
    float r = length(p);
    if (r > 1.0) discard;
    float glow = exp(-r * r * 3.6);
    fragColor = vec4(vColor.rgb * (1.8 * glow) * uHdrEncode, glow * vColor.a);
  } else if (vType < 2.5) {
    // Type 2: Soft translucent waterfall mist spray
    float r = length(p);
    if (r > 1.0) discard;
    float puff = pow(1.0 - r, 1.8);
    fragColor = vec4(vColor.rgb * uHdrEncode, puff * vColor.a * 0.55);
  } else {
    // Type 3: Radiant Beacon Energy Sparkle (crisp diamond + HDR glow)
    float d = abs(p.x) + abs(p.y);
    float core = exp(-dot(p, p) * 5.2) + smoothstep(0.85, 0.15, d) * 0.65;
    if (core < 0.04) discard;
    fragColor = vec4(vColor.rgb * (2.6 * core) * uHdrEncode, clamp(core, 0.0, 1.0) * vColor.a);
  }
}
`;

// ── 7. HDR Bloom Extraction + Separable 9-Tap Gaussian Blur + ACES Filmic Composite ──
export const BRIGHT_FS = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uSceneTex;
uniform float uHdrDecode;

void main() {
  vec3 c = texture(uSceneTex, vUv).rgb * uHdrDecode;
  float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  // Soft knee HDR threshold extracts Moon, Lanterns, Beacon Core, Beam & Water Sparkles
  float knee = 0.55;
  float threshold = 0.88;
  float soft = clamp((luma - threshold + knee) / (2.0 * knee), 0.0, 1.0);
  soft = soft * soft * knee;
  float contrib = max(luma - threshold, soft) / max(luma, 0.0001);
  fragColor = vec4(max(vec3(0.0), c * contrib) * (1.0 / uHdrDecode), 1.0);
}
`;

export const BLUR_FS = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTex;
uniform vec2 uDir;

void main() {
  vec2 texel = 1.0 / vec2(textureSize(uTex, 0));
  vec3 sum = texture(uTex, vUv).rgb * 0.227027;
  vec2 d1 = uDir * texel * 1.4;
  vec2 d2 = uDir * texel * 3.1;
  vec2 d3 = uDir * texel * 5.0;
  vec2 d4 = uDir * texel * 7.2;
  sum += (texture(uTex, vUv + d1).rgb + texture(uTex, vUv - d1).rgb) * 0.1945946;
  sum += (texture(uTex, vUv + d2).rgb + texture(uTex, vUv - d2).rgb) * 0.1216216;
  sum += (texture(uTex, vUv + d3).rgb + texture(uTex, vUv - d3).rgb) * 0.054054;
  sum += (texture(uTex, vUv + d4).rgb + texture(uTex, vUv - d4).rgb) * 0.016216;
  fragColor = vec4(sum, 1.0);
}
`;

export const COMPOSITE_FS = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uSceneTex;
uniform sampler2D uBloomTex;
uniform float uHdrDecode;
uniform float uBloomStrength;
uniform float uExposure;
uniform float uDiveGlow;
uniform float uFadeIn;

vec3 acesFilm(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  vec3 scene = texture(uSceneTex, vUv).rgb * uHdrDecode;
  vec3 bloom = texture(uBloomTex, vUv).rgb * uHdrDecode;

  vec3 hdr = scene + bloom * uBloomStrength;

  // Act 4 Dive-into-Beacon radiant center convergence glow (only builds cleanly near 7.1s-7.8s!)
  if (uDiveGlow > 0.001) {
    vec2 centered = (vUv - 0.5) * vec2(1.25, 1.0);
    float r = length(centered);
    float radial = exp(-r * r * mix(3.4, 1.0, uDiveGlow));
    vec3 diveCol = mix(vec3(0.14, 0.88, 0.86), vec3(0.92, 1.0, 0.98), uDiveGlow * 0.55);
    hdr += diveCol * radial * uDiveGlow * 1.55;
  }

  hdr *= uExposure;

  // ACES Filmic Tone Mapping (prevents cheap neon clip, creates genuine cinema shader look!)
  vec3 mapped = acesFilm(hdr);

  // Subtle BSL cool-shadow / warm-highlight filmic polish
  mapped = pow(mapped, vec3(1.0 / 2.2));
  float luma = dot(mapped, vec3(0.2126, 0.7152, 0.0722));
  // Slight saturation lift so sakura pink & lush cherry meadow green pop vividly against blue night
  mapped = mix(vec3(luma), mapped, 1.12);

  // Subtle cinematic edge vignette
  vec2 vigUv = vUv * 2.0 - 1.0;
  float vig = 1.0 - dot(vigUv, vigUv) * 0.16;
  mapped *= clamp(vig, 0.68, 1.0);

  // Smooth opening fade from deep midnight
  mapped *= uFadeIn;

  fragColor = vec4(mapped, 1.0);
}
`;
