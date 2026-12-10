import {
  buildCherryIslandGeometry,
  type IslandSceneGeometry,
  type MeshBufferData,
} from './islandBlueprint';
import {
  generateFallbackAtlas,
  type LoadedAtlasImages,
} from './minecraftTextures';
import {
  BEAM_FS,
  BEAM_VS,
  BLUR_FS,
  BRIGHT_FS,
  COMPOSITE_FS,
  FULLSCREEN_VS,
  PARTICLE_FS,
  PARTICLE_VS,
  SHADOW_FS,
  SHADOW_VS,
  SKY_FS,
  VOXEL_FS,
  VOXEL_VS,
  WATER_FS,
  WATER_VS,
} from './shaderSources';

/**
 * Ultra-lightweight zero-dependency WebGL2 Minecraft + BSL/Complementary Shader Engine.
 * Renders the floating Cherry Grove Sanctuary island with real 1024x1024 PCF moonlight
 * shadows, 5 flickering warm lanterns, animated Fresnel water/waterfall, dual-layer
 * rotating Beacon beam, 3D falling cherry petals, and dual-pass HDR Gaussian Bloom
 * with ACES Filmic Tone Mapping.
 */

export const INTRO_TIMELINE = {
  TOTAL_MS: 11800,
  IGNITE_MS: 4600,
  DIVE_MS: 6350,
  SILENCE_MS: 7820,
  BURST_MS: 8020,
  EXIT_MS: 10900,
} as const;

type Vec3 = [number, number, number];
type Mat4 = Float32Array;

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / Math.max(0.0001, e1 - e0));
  return t * t * (3 - 2 * t);
}

function easeOutQuart(t: number): number {
  const inv = 1 - clamp01(t);
  return 1 - inv * inv * inv * inv;
}

function easeInCubic(t: number): number {
  const x = clamp01(t);
  return x * x * x;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function catmullRom1D(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

function sampleSplineVec3(pts: readonly Vec3[], s: number): Vec3 {
  const n = pts.length - 1;
  const clamped = Math.max(0, Math.min(n, s));
  const seg = Math.min(n - 1, Math.floor(clamped));
  const t = clamped - seg;
  const p0 = pts[Math.max(0, seg - 1)];
  const p1 = pts[seg];
  const p2 = pts[Math.min(n, seg + 1)];
  const p3 = pts[Math.min(n, seg + 2)];
  return [
    catmullRom1D(p0[0], p1[0], p2[0], p3[0], t),
    catmullRom1D(p0[1], p1[1], p2[1], p3[1], t),
    catmullRom1D(p0[2], p1[2], p2[2], p3[2], t),
  ];
}

function sampleSplineScalar(vals: readonly number[], s: number): number {
  const n = vals.length - 1;
  const clamped = Math.max(0, Math.min(n, s));
  const seg = Math.min(n - 1, Math.floor(clamped));
  const t = clamped - seg;
  return catmullRom1D(
    vals[Math.max(0, seg - 1)],
    vals[seg],
    vals[Math.min(n, seg + 1)],
    vals[Math.min(n, seg + 2)],
    t,
  );
}

function normalize3(v: Vec3): Vec3 {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function sub3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function cross3(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function dot3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function mat4Perspective(fovRad: number, aspect: number, near: number, far: number): Mat4 {
  const f = 1.0 / Math.tan(fovRad * 0.5);
  const nf = 1.0 / (near - far);
  const out = new Float32Array(16);
  out[0] = f / Math.max(0.01, aspect);
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

function mat4Ortho(
  left: number,
  right: number,
  bottom: number,
  top: number,
  near: number,
  far: number,
): Mat4 {
  const out = new Float32Array(16);
  const lr = 1 / (left - right);
  const bt = 1 / (bottom - top);
  const nf = 1 / (near - far);
  out[0] = -2 * lr;
  out[5] = -2 * bt;
  out[10] = 2 * nf;
  out[12] = (left + right) * lr;
  out[13] = (top + bottom) * bt;
  out[14] = (far + near) * nf;
  out[15] = 1;
  return out;
}

function mat4LookAt(eye: Vec3, target: Vec3, up: Vec3): Mat4 {
  const z = normalize3(sub3(eye, target));
  const x = normalize3(cross3(up, z));
  const y = cross3(z, x);
  const out = new Float32Array(16);
  out[0] = x[0]; out[1] = y[0]; out[2] = z[0]; out[3] = 0;
  out[4] = x[1]; out[5] = y[1]; out[6] = z[1]; out[7] = 0;
  out[8] = x[2]; out[9] = y[2]; out[10] = z[2]; out[11] = 0;
  out[12] = -dot3(x, eye);
  out[13] = -dot3(y, eye);
  out[14] = -dot3(z, eye);
  out[15] = 1;
  return out;
}

function mat4Multiply(a: Mat4, b: Mat4): Mat4 {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col += 1) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    out[col * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

function mat4Invert(m: Mat4): Mat4 {
  const out = new Float32Array(16);
  const a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3];
  const a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7];
  const a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11];
  const a30 = m[12], a31 = m[13], a32 = m[14], a33 = m[15];

  const b00 = a00 * a11 - a01 * a10;
  const b01 = a00 * a12 - a02 * a10;
  const b02 = a00 * a13 - a03 * a10;
  const b03 = a01 * a12 - a02 * a11;
  const b04 = a01 * a13 - a03 * a11;
  const b05 = a02 * a13 - a03 * a12;
  const b06 = a20 * a31 - a21 * a30;
  const b07 = a20 * a32 - a22 * a30;
  const b08 = a20 * a33 - a23 * a30;
  const b09 = a21 * a32 - a22 * a31;
  const b10 = a21 * a33 - a23 * a31;
  const b11 = a22 * a33 - a23 * a32;

  let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
  if (Math.abs(det) < 1e-8) return out;
  det = 1.0 / det;

  out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det;
  out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
  out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det;
  out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
  out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det;
  out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
  out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det;
  out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
  out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det;
  out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
  out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det;
  out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
  out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det;
  out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
  out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det;
  out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
  return out;
}

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type);
  if (!sh) throw new Error('Failed to create shader');
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(sh) || 'unknown shader error';
    gl.deleteShader(sh);
    throw new Error(`Shader compile error: ${info}`);
  }
  return sh;
}

function linkProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error('Failed to create program');
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog) || 'unknown link error';
    gl.deleteProgram(prog);
    throw new Error(`Program link error: ${info}`);
  }
  return prog;
}

interface GpuMesh {
  vao: WebGLVertexArrayObject;
  vbo: WebGLBuffer;
  ibo: WebGLBuffer;
  indexCount: number;
}

interface ParticleState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  r: number;
  g: number;
  b: number;
  a: number;
  size: number;
  type: number; // 0=petal, 1=firefly, 2=mist, 3=beacon spark
  phase: number;
  orbitR: number;
  orbitAng: number;
  baseY: number;
}

// Square Moon hangs right in the upper-right sky behind the Beacon & Waterfall, casting diagonal shadows!
const MOON_DIR: Vec3 = normalize3([0.36, 0.25, -0.90]);

function buildBeamPrismMesh(gl: WebGL2RenderingContext): GpuMesh {
  // Unit vertical 4-sided square prism: x,z in [-1, 1], y in [0, 1]
  // 8 floats per vertex: pos(3), normal(3), uv(2)
  const verts = new Float32Array([
    // +Z
    -1, 1, 1, 0, 0, 1, 0, 1,
    -1, 0, 1, 0, 0, 1, 0, 0,
     1, 0, 1, 0, 0, 1, 1, 0,
     1, 1, 1, 0, 0, 1, 1, 1,
    // -Z
     1, 1, -1, 0, 0, -1, 0, 1,
     1, 0, -1, 0, 0, -1, 0, 0,
    -1, 0, -1, 0, 0, -1, 1, 0,
    -1, 1, -1, 0, 0, -1, 1, 1,
    // +X
     1, 1, 1, 1, 0, 0, 0, 1,
     1, 0, 1, 1, 0, 0, 0, 0,
     1, 0, -1, 1, 0, 0, 1, 0,
     1, 1, -1, 1, 0, 0, 1, 1,
    // -X
    -1, 1, -1, -1, 0, 0, 0, 1,
    -1, 0, -1, -1, 0, 0, 0, 0,
    -1, 0, 1, -1, 0, 0, 1, 0,
    -1, 1, 1, -1, 0, 0, 1, 1,
  ]);
  const indices = new Uint32Array([
    0, 1, 2, 0, 2, 3,
    4, 5, 6, 4, 6, 7,
    8, 9, 10, 8, 10, 11,
    12, 13, 14, 12, 14, 15,
  ]);

  const vao = gl.createVertexArray()!;
  const vbo = gl.createBuffer()!;
  const ibo = gl.createBuffer()!;
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

  const stride = 8 * 4;
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 12);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 24);
  gl.bindVertexArray(null);

  return { vao, vbo, ibo, indexCount: indices.length };
}

export class MinecraftShaderScene {
  private gl: WebGL2RenderingContext;
  private geometry: IslandSceneGeometry;

  private shadowProg: WebGLProgram;
  private skyProg: WebGLProgram;
  private voxelProg: WebGLProgram;
  private waterProg: WebGLProgram;
  private beamProg: WebGLProgram;
  private particleProg: WebGLProgram;
  private brightProg: WebGLProgram;
  private blurProg: WebGLProgram;
  private compositeProg: WebGLProgram;

  private emptyVao: WebGLVertexArrayObject;
  private opaqueMesh: GpuMesh;
  private cutoutMesh: GpuMesh;
  private translucentMesh: GpuMesh;
  private waterMesh: GpuMesh;
  private beamMesh: GpuMesh;

  private albedoTex: WebGLTexture;
  private pbrTex: WebGLTexture;

  private shadowSize = 1024;
  private shadowFbo: WebGLFramebuffer;
  private shadowDepthTex: WebGLTexture;
  private lightVP: Mat4;

  // Offscreen HDR + Bloom FBOs
  private useFloatFbo: boolean;
  private hdrEncode: number;
  private hdrDecode: number;
  private sceneFbo: WebGLFramebuffer | null = null;
  private sceneColorTex: WebGLTexture | null = null;
  private sceneDepthRb: WebGLRenderbuffer | null = null;
  private bloomFboA: WebGLFramebuffer | null = null;
  private bloomTexA: WebGLTexture | null = null;
  private bloomFboB: WebGLFramebuffer | null = null;
  private bloomTexB: WebGLTexture | null = null;
  private fbWidth = 1;
  private fbHeight = 1;
  private bloomW = 1;
  private bloomH = 1;

  // Dynamic 3D particle system (sorted into [alphaParticles | additiveParticles])
  private particles: ParticleState[] = [];
  private alphaParticleCount = 0;
  private particleData: Float32Array;
  private particleVao: WebGLVertexArrayObject;
  private particleVbo: WebGLBuffer;

  private flatLanterns: Float32Array;
  private shadowDirty = true;
  private disposed = false;

  // Cached uniform locations (zero driver string lookups during per-frame render!)
  private locs: {
    shadow: { lightVP: WebGLUniformLocation | null; albedo: WebGLUniformLocation | null };
    sky: { invVP: WebGLUniformLocation | null; camPos: WebGLUniformLocation | null; moonDir: WebGLUniformLocation | null; time: WebGLUniformLocation | null; beaconPow: WebGLUniformLocation | null; hdrEnc: WebGLUniformLocation | null };
    voxel: { vp: WebGLUniformLocation | null; lightVP: WebGLUniformLocation | null; time: WebGLUniformLocation | null; camPos: WebGLUniformLocation | null; moonDir: WebGLUniformLocation | null; lanterns: WebGLUniformLocation | null; beaconPos: WebGLUniformLocation | null; beaconPow: WebGLUniformLocation | null; hdrEnc: WebGLUniformLocation | null; albedo: WebGLUniformLocation | null; pbr: WebGLUniformLocation | null; shadow: WebGLUniformLocation | null; cutout: WebGLUniformLocation | null; translucent: WebGLUniformLocation | null };
    water: { vp: WebGLUniformLocation | null; time: WebGLUniformLocation | null; camPos: WebGLUniformLocation | null; moonDir: WebGLUniformLocation | null; lanterns: WebGLUniformLocation | null; beaconPos: WebGLUniformLocation | null; beaconPow: WebGLUniformLocation | null; hdrEnc: WebGLUniformLocation | null };
    beam: { vp: WebGLUniformLocation | null; beaconPos: WebGLUniformLocation | null; camPos: WebGLUniformLocation | null; time: WebGLUniformLocation | null; height: WebGLUniformLocation | null; intensity: WebGLUniformLocation | null; hdrEnc: WebGLUniformLocation | null; radius: WebGLUniformLocation | null; spin: WebGLUniformLocation | null; outer: WebGLUniformLocation | null };
    particle: { vp: WebGLUniformLocation | null; scale: WebGLUniformLocation | null; time: WebGLUniformLocation | null; hdrEnc: WebGLUniformLocation | null };
    bright: { scene: WebGLUniformLocation | null; hdrDec: WebGLUniformLocation | null };
    blur: { tex: WebGLUniformLocation | null; dir: WebGLUniformLocation | null };
    composite: { scene: WebGLUniformLocation | null; bloom: WebGLUniformLocation | null; hdrDec: WebGLUniformLocation | null; bloomStr: WebGLUniformLocation | null; exp: WebGLUniformLocation | null; diveGlow: WebGLUniformLocation | null; fadeIn: WebGLUniformLocation | null };
  };

  static create(
    canvas: HTMLCanvasElement,
    isMobile: boolean,
    atlasImages?: LoadedAtlasImages | null,
  ): MinecraftShaderScene | null {
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: true,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    if (!gl) return null;
    try {
      return new MinecraftShaderScene(gl, isMobile, atlasImages ?? null);
    } catch (err) {
      console.warn('[MinecraftShaderScene] WebGL2 init failed, falling back:', err);
      return null;
    }
  }

  private constructor(
    gl: WebGL2RenderingContext,
    isMobile: boolean,
    atlasImages: LoadedAtlasImages | null,
  ) {
    this.gl = gl;
    this.shadowSize = isMobile ? 768 : 1024;

    // Detect native half-float render target support for full HDR bloom headroom
    const floatExt = gl.getExtension('EXT_color_buffer_float');
    const halfFloatExt = gl.getExtension('EXT_color_buffer_half_float');
    this.useFloatFbo = Boolean(floatExt || halfFloatExt);
    // When RGBA8 fallback is used, scale HDR by 0.25 to preserve [0..4.0] radiance range cleanly
    this.hdrEncode = this.useFloatFbo ? 1.0 : 0.25;
    this.hdrDecode = this.useFloatFbo ? 1.0 : 4.0;

    // Compile all shader programs
    this.shadowProg = linkProgram(gl, SHADOW_VS, SHADOW_FS);
    this.skyProg = linkProgram(gl, FULLSCREEN_VS, SKY_FS);
    this.voxelProg = linkProgram(gl, VOXEL_VS, VOXEL_FS);
    this.waterProg = linkProgram(gl, WATER_VS, WATER_FS);
    this.beamProg = linkProgram(gl, BEAM_VS, BEAM_FS);
    this.particleProg = linkProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.brightProg = linkProgram(gl, FULLSCREEN_VS, BRIGHT_FS);
    this.blurProg = linkProgram(gl, FULLSCREEN_VS, BLUR_FS);
    this.compositeProg = linkProgram(gl, FULLSCREEN_VS, COMPOSITE_FS);

    this.locs = {
      shadow: {
        lightVP: gl.getUniformLocation(this.shadowProg, 'uLightVP'),
        albedo: gl.getUniformLocation(this.shadowProg, 'uAlbedoAtlas'),
      },
      sky: {
        invVP: gl.getUniformLocation(this.skyProg, 'uInvViewProj'),
        camPos: gl.getUniformLocation(this.skyProg, 'uCameraPos'),
        moonDir: gl.getUniformLocation(this.skyProg, 'uMoonDir'),
        time: gl.getUniformLocation(this.skyProg, 'uTime'),
        beaconPow: gl.getUniformLocation(this.skyProg, 'uBeaconPower'),
        hdrEnc: gl.getUniformLocation(this.skyProg, 'uHdrEncode'),
      },
      voxel: {
        vp: gl.getUniformLocation(this.voxelProg, 'uViewProj'),
        lightVP: gl.getUniformLocation(this.voxelProg, 'uLightVP'),
        time: gl.getUniformLocation(this.voxelProg, 'uTime'),
        camPos: gl.getUniformLocation(this.voxelProg, 'uCameraPos'),
        moonDir: gl.getUniformLocation(this.voxelProg, 'uMoonDir'),
        lanterns:
          gl.getUniformLocation(this.voxelProg, 'uLanterns[0]') ??
          gl.getUniformLocation(this.voxelProg, 'uLanterns'),
        beaconPos: gl.getUniformLocation(this.voxelProg, 'uBeaconPos'),
        beaconPow: gl.getUniformLocation(this.voxelProg, 'uBeaconPower'),
        hdrEnc: gl.getUniformLocation(this.voxelProg, 'uHdrEncode'),
        albedo: gl.getUniformLocation(this.voxelProg, 'uAlbedoAtlas'),
        pbr: gl.getUniformLocation(this.voxelProg, 'uPbrAtlas'),
        shadow: gl.getUniformLocation(this.voxelProg, 'uShadowMap'),
        cutout: gl.getUniformLocation(this.voxelProg, 'uIsCutout'),
        translucent: gl.getUniformLocation(this.voxelProg, 'uIsTranslucent'),
      },
      water: {
        vp: gl.getUniformLocation(this.waterProg, 'uViewProj'),
        time: gl.getUniformLocation(this.waterProg, 'uTime'),
        camPos: gl.getUniformLocation(this.waterProg, 'uCameraPos'),
        moonDir: gl.getUniformLocation(this.waterProg, 'uMoonDir'),
        lanterns:
          gl.getUniformLocation(this.waterProg, 'uLanterns[0]') ??
          gl.getUniformLocation(this.waterProg, 'uLanterns'),
        beaconPos: gl.getUniformLocation(this.waterProg, 'uBeaconPos'),
        beaconPow: gl.getUniformLocation(this.waterProg, 'uBeaconPower'),
        hdrEnc: gl.getUniformLocation(this.waterProg, 'uHdrEncode'),
      },
      beam: {
        vp: gl.getUniformLocation(this.beamProg, 'uViewProj'),
        beaconPos: gl.getUniformLocation(this.beamProg, 'uBeaconPos'),
        camPos: gl.getUniformLocation(this.beamProg, 'uCameraPos'),
        time: gl.getUniformLocation(this.beamProg, 'uTime'),
        height: gl.getUniformLocation(this.beamProg, 'uBeamHeight'),
        intensity: gl.getUniformLocation(this.beamProg, 'uBeamIntensity'),
        hdrEnc: gl.getUniformLocation(this.beamProg, 'uHdrEncode'),
        radius: gl.getUniformLocation(this.beamProg, 'uBeamRadius'),
        spin: gl.getUniformLocation(this.beamProg, 'uSpinSpeed'),
        outer: gl.getUniformLocation(this.beamProg, 'uIsOuter'),
      },
      particle: {
        vp: gl.getUniformLocation(this.particleProg, 'uViewProj'),
        scale: gl.getUniformLocation(this.particleProg, 'uPointScale'),
        time: gl.getUniformLocation(this.particleProg, 'uTime'),
        hdrEnc: gl.getUniformLocation(this.particleProg, 'uHdrEncode'),
      },
      bright: {
        scene: gl.getUniformLocation(this.brightProg, 'uSceneTex'),
        hdrDec: gl.getUniformLocation(this.brightProg, 'uHdrDecode'),
      },
      blur: {
        tex: gl.getUniformLocation(this.blurProg, 'uTex'),
        dir: gl.getUniformLocation(this.blurProg, 'uDir'),
      },
      composite: {
        scene: gl.getUniformLocation(this.compositeProg, 'uSceneTex'),
        bloom: gl.getUniformLocation(this.compositeProg, 'uBloomTex'),
        hdrDec: gl.getUniformLocation(this.compositeProg, 'uHdrDecode'),
        bloomStr: gl.getUniformLocation(this.compositeProg, 'uBloomStrength'),
        exp: gl.getUniformLocation(this.compositeProg, 'uExposure'),
        diveGlow: gl.getUniformLocation(this.compositeProg, 'uDiveGlow'),
        fadeIn: gl.getUniformLocation(this.compositeProg, 'uFadeIn'),
      },
    };

    this.emptyVao = gl.createVertexArray()!;

    // Upload official Mojang 1.21.4 PNG atlases immediately if ready (or instant fallback until upgraded)
    const fallback = generateFallbackAtlas();
    this.albedoTex = this.createAtlasTexture(fallback.size, fallback.albedo);
    this.pbrTex = this.createAtlasTexture(fallback.size, fallback.pbr);
    if (atlasImages) {
      this.uploadAtlasImages(atlasImages);
    }

    // Build hand-crafted Grand Cherry Grove Floating Island meshes
    this.geometry = buildCherryIslandGeometry();
    this.opaqueMesh = this.uploadVoxelMesh(this.geometry.opaque);
    this.cutoutMesh = this.uploadVoxelMesh(this.geometry.cutout);
    this.translucentMesh = this.uploadVoxelMesh(this.geometry.translucent);
    this.waterMesh = this.uploadWaterMesh(this.geometry.water);
    this.beamMesh = buildBeamPrismMesh(gl);

    this.flatLanterns = new Float32Array(18);
    for (let i = 0; i < 6; i += 1) {
      const l = this.geometry.lanternLights[i] ?? [0, 3, 0];
      this.flatLanterns[i * 3] = l[0];
      this.flatLanterns[i * 3 + 1] = l[1];
      this.flatLanterns[i * 3 + 2] = l[2];
    }

    // Shadow map FBO (expanded frustum cleanly covers both Cherry Trees + entire 23x19 island!)
    const { fbo, depthTex } = this.createShadowMap(this.shadowSize);
    this.shadowFbo = fbo;
    this.shadowDepthTex = depthTex;

    const shadowEye: Vec3 = [
      MOON_DIR[0] * 28.0 - 0.5,
      MOON_DIR[1] * 28.0 + 4.0,
      MOON_DIR[2] * 28.0 - 0.5,
    ];
    const lightView = mat4LookAt(shadowEye, [-0.5, 3.2, -0.5], [0, 1, 0]);
    const lightProj = mat4Ortho(-17.5, 17.5, -17.5, 17.5, 2.0, 68.0);
    this.lightVP = mat4Multiply(lightProj, lightView);

    // Build initial 3D particles
    this.initParticles(isMobile);
    this.particleData = new Float32Array(this.particles.length * 9);
    this.particleVao = gl.createVertexArray()!;
    this.particleVbo = gl.createBuffer()!;
    gl.bindVertexArray(this.particleVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.particleVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.particleData.byteLength, gl.DYNAMIC_DRAW);
    const pStride = 9 * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, pStride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, pStride, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, pStride, 28);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 1, gl.FLOAT, false, pStride, 32);
    gl.bindVertexArray(null);

    this.resize(gl.canvas.width || 1280, gl.canvas.height || 720);
  }

  uploadAtlasImages(images: LoadedAtlasImages) {
    if (this.disposed) return;
    const gl = this.gl;
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);

    gl.bindTexture(gl.TEXTURE_2D, this.albedoTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, images.albedo);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

    gl.bindTexture(gl.TEXTURE_2D, this.pbrTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, images.pbr);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

    gl.bindTexture(gl.TEXTURE_2D, null);
    this.shadowDirty = true;
  }

  private createAtlasTexture(size: number, pixels: Uint8Array): WebGLTexture {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    // Razor-sharp Minecraft pixel texels (NEVER blurry!)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_2D, null);
    return tex;
  }

  private uploadVoxelMesh(data: MeshBufferData): GpuMesh {
    const gl = this.gl;
    const vao = gl.createVertexArray()!;
    const vbo = gl.createBuffer()!;
    const ibo = gl.createBuffer()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, data.vertices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.indices, gl.STATIC_DRAW);

    const stride = 10 * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 24);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 1, gl.FLOAT, false, stride, 32);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4, 1, gl.FLOAT, false, stride, 36);
    gl.bindVertexArray(null);
    return { vao, vbo, ibo, indexCount: data.indexCount };
  }

  private uploadWaterMesh(data: MeshBufferData): GpuMesh {
    const gl = this.gl;
    const vao = gl.createVertexArray()!;
    const vbo = gl.createBuffer()!;
    const ibo = gl.createBuffer()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, data.vertices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.indices, gl.STATIC_DRAW);

    const stride = 9 * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 24);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 1, gl.FLOAT, false, stride, 32);
    gl.bindVertexArray(null);
    return { vao, vbo, ibo, indexCount: data.indexCount };
  }

  private createShadowMap(size: number): { fbo: WebGLFramebuffer; depthTex: WebGLTexture } {
    const gl = this.gl;
    const depthTex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, depthTex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.DEPTH_COMPONENT24,
      size,
      size,
      0,
      gl.DEPTH_COMPONENT,
      gl.UNSIGNED_INT,
      null,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depthTex, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);
    return { fbo, depthTex };
  }

  private createColorTarget(w: number, h: number, withDepth: boolean): {
    fbo: WebGLFramebuffer;
    tex: WebGLTexture;
    depthRb: WebGLRenderbuffer | null;
  } {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (this.useFloatFbo) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

    let depthRb: WebGLRenderbuffer | null = null;
    if (withDepth) {
      depthRb = gl.createRenderbuffer()!;
      gl.bindRenderbuffer(gl.RENDERBUFFER, depthRb);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthRb);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindRenderbuffer(gl.RENDERBUFFER, null);
    return { fbo, tex, depthRb };
  }

  private destroyOffscreenTargets() {
    const gl = this.gl;
    if (this.sceneFbo) gl.deleteFramebuffer(this.sceneFbo);
    if (this.sceneColorTex) gl.deleteTexture(this.sceneColorTex);
    if (this.sceneDepthRb) gl.deleteRenderbuffer(this.sceneDepthRb);
    if (this.bloomFboA) gl.deleteFramebuffer(this.bloomFboA);
    if (this.bloomTexA) gl.deleteTexture(this.bloomTexA);
    if (this.bloomFboB) gl.deleteFramebuffer(this.bloomFboB);
    if (this.bloomTexB) gl.deleteTexture(this.bloomTexB);
    this.sceneFbo = null;
    this.sceneColorTex = null;
    this.sceneDepthRb = null;
    this.bloomFboA = null;
    this.bloomTexA = null;
    this.bloomFboB = null;
    this.bloomTexB = null;
  }

  resize(pixelW: number, pixelH: number) {
    const w = Math.max(2, Math.round(pixelW));
    const h = Math.max(2, Math.round(pixelH));
    if (w === this.fbWidth && h === this.fbHeight && this.sceneFbo) return;
    this.fbWidth = w;
    this.fbHeight = h;
    this.bloomW = Math.max(2, Math.round(w / 4));
    this.bloomH = Math.max(2, Math.round(h / 4));

    this.destroyOffscreenTargets();

    const scene = this.createColorTarget(w, h, true);
    this.sceneFbo = scene.fbo;
    this.sceneColorTex = scene.tex;
    this.sceneDepthRb = scene.depthRb;

    // Verify FBO completeness; if half-float fails on a rare driver, gracefully downgrade to RGBA8!
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sceneFbo);
    const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (status !== gl.FRAMEBUFFER_COMPLETE && this.useFloatFbo) {
      this.useFloatFbo = false;
      this.hdrEncode = 0.25;
      this.hdrDecode = 4.0;
      this.destroyOffscreenTargets();
      const fb = this.createColorTarget(w, h, true);
      this.sceneFbo = fb.fbo;
      this.sceneColorTex = fb.tex;
      this.sceneDepthRb = fb.depthRb;
    }

    const bA = this.createColorTarget(this.bloomW, this.bloomH, false);
    this.bloomFboA = bA.fbo;
    this.bloomTexA = bA.tex;
    const bB = this.createColorTarget(this.bloomW, this.bloomH, false);
    this.bloomFboB = bB.fbo;
    this.bloomTexB = bB.tex;
  }

  private initParticles(isMobile: boolean) {
    const b = this.geometry.cherryCanopyBounds;
    const wf = this.geometry.waterfallOrigin;
    const beacon = this.geometry.beaconPos;

    const alphaList: ParticleState[] = [];
    const addList: ParticleState[] = [];

    // 1. Falling 1.20 Cherry Blossom Petals spawning authentically beneath BOTH Cherry Tree canopies!
    const petalCount = isMobile ? 64 : 110;
    for (let i = 0; i < petalCount; i += 1) {
      const s1 = ((i * 73) % 100) / 100;
      const s2 = ((i * 137) % 100) / 100;
      const s3 = ((i * 199) % 100) / 100;
      const rightTree = i % 4 === 0;
      const bright = i % 3 === 0;
      alphaList.push({
        x: rightTree ? lerp(3.2, 8.8, s1) : lerp(-10.8, -3.2, s1),
        y: lerp(2.0, b.maxY, s2),
        z: rightTree ? lerp(-7.2, -3.2, s3) : lerp(-5.4, 1.2, s3),
        vx: 0.34 + s2 * 0.26,
        vy: -(0.46 + s3 * 0.38),
        vz: 0.16 + (s1 - 0.5) * 0.24,
        r: bright ? 1.0 : 0.95,
        g: bright ? 0.72 : 0.52,
        b: bright ? 0.84 : 0.70,
        a: 0.90,
        size: 0.18 + (i % 4) * 0.045,
        type: 0,
        phase: i * 1.13,
        orbitR: rightTree ? 1 : 0, // tag which tree canopy respawns this petal
        orbitAng: 0,
        baseY: lerp(b.minY, b.maxY, s2),
      });
    }

    // 2. Waterfall Mist Spray droplets billowing gently across the wide 2-block plunge & cascade
    const mistCount = isMobile ? 24 : 42;
    for (let i = 0; i < mistCount; i += 1) {
      const s1 = ((i * 47) % 100) / 100;
      const s2 = ((i * 89) % 100) / 100;
      alphaList.push({
        x: wf[0] + (s1 - 0.5) * 1.9,
        y: wf[1] - s2 * 7.5,
        z: wf[2] + (s2 * 0.6),
        vx: (s1 - 0.5) * 0.3,
        vy: -1.1 - s1 * 1.1,
        vz: 0.25 + s1 * 0.2,
        r: 0.72,
        g: 0.90,
        b: 1.0,
        a: 0.45,
        size: 0.52 + s1 * 0.46,
        type: 2,
        phase: i * 0.9,
        orbitR: 0,
        orbitAng: 0,
        baseY: wf[1],
      });
    }

    // 3. Warm Lantern Fireflies + Rising Campfire Hearth Embers!
    const fireflyCount = isMobile ? 28 : 44;
    const cf = this.geometry.campfirePos;
    for (let i = 0; i < fireflyCount; i += 1) {
      const isEmber = i < 12;
      const lan = isEmber ? cf : this.geometry.lanternLights[i % 5];
      const ang = (i / fireflyCount) * Math.PI * 2;
      const rad = isEmber ? 0.15 + ((i * 29) % 100) / 100 * 0.45 : 0.8 + ((i * 31) % 100) / 100 * 3.6;
      addList.push({
        x: lan[0] + Math.cos(ang) * rad,
        y: lan[1] + ((i * 53) % 100) / 100 * (isEmber ? 3.2 : 2.2),
        z: lan[2] + Math.sin(ang) * rad,
        vx: 0,
        vy: isEmber ? 0.85 + (i % 4) * 0.28 : 0.12 + (i % 4) * 0.05,
        vz: 0,
        r: 1.0,
        g: isEmber ? 0.52 : 0.76,
        b: isEmber ? 0.16 : 0.36,
        a: 0.88,
        size: isEmber ? 0.18 + (i % 3) * 0.05 : 0.24 + (i % 3) * 0.07,
        type: 1,
        phase: i * 1.7,
        orbitR: isEmber ? -rad : rad, // Negative orbitR tags rising campfire embers cleanly!
        orbitAng: ang,
        baseY: lan[1] + 0.35,
      });
    }

    // 4. Beacon Charge Spirals & Ascending Energy Sparks (activate in Acts 2-4!)
    const sparkCount = isMobile ? 48 : 84;
    for (let i = 0; i < sparkCount; i += 1) {
      const ang = (i / sparkCount) * Math.PI * 2 + (i % 7) * 0.4;
      const rad = 1.1 + ((i * 61) % 100) / 100 * 5.2;
      const emerald = i % 3 === 0;
      const gold = i % 7 === 0;
      addList.push({
        x: beacon[0] + Math.cos(ang) * rad,
        y: beacon[1] + ((i * 41) % 100) / 100 * 5.0 - 1.5,
        z: beacon[2] + Math.sin(ang) * rad,
        vx: 0,
        vy: 3.5 + (i % 5) * 1.8,
        vz: 0,
        r: gold ? 1.0 : emerald ? 0.34 : 0.22,
        g: gold ? 0.88 : emerald ? 0.98 : 0.96,
        b: gold ? 0.32 : emerald ? 0.62 : 0.96,
        a: 0.0,
        size: 0.26 + (i % 4) * 0.07,
        type: 3,
        phase: i * 0.83,
        orbitR: rad,
        orbitAng: ang,
        baseY: ((i * 37) % 100) / 100,
      });
    }

    this.alphaParticleCount = alphaList.length;
    this.particles = [...alphaList, ...addList];
  }

  private updateParticles(tSec: number, dt: number, chargeT: number, beamPower: number, diveT: number) {
    const b = this.geometry.cherryCanopyBounds;
    const wf = this.geometry.waterfallOrigin;
    const beacon = this.geometry.beaconPos;

    for (let i = 0; i < this.particles.length; i += 1) {
      const p = this.particles[i];

      if (p.type === 0) {
        // Tumbling Cherry Blossom Petals catching updraft when Beacon fires!
        const swayX = Math.sin(tSec * 1.45 + p.phase) * 0.55;
        const swayZ = Math.cos(tSec * 1.15 + p.phase * 1.3) * 0.45;
        p.x += (p.vx + swayX * 0.4) * dt;
        p.y += (p.vy + beamPower * 1.45) * dt;
        p.z += (p.vz + swayZ * 0.4) * dt;
        if (p.y < -3.5 || p.y > 16.0 || p.x > 11.5) {
          const seed = (p.phase * 17.3 + tSec) % 1;
          const u1 = Math.abs(Math.sin(p.phase * 3.1 + tSec * 0.2));
          const u2 = Math.abs(Math.cos(p.phase * 2.7 + tSec * 0.2));
          if (p.orbitR > 0.5) {
            p.x = lerp(3.2, 8.8, u1);
            p.z = lerp(-7.2, -3.2, u2);
          } else {
            p.x = lerp(-10.8, -3.2, u1);
            p.z = lerp(-5.4, 1.2, u2);
          }
          p.y = lerp(b.minY + 0.5, b.maxY, Math.abs(seed));
        }
      } else if (p.type === 2) {
        // Cascading Waterfall Mist Spray
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.x += Math.sin(tSec * 2.5 + p.phase) * 0.16 * dt;
        if (p.y < -8.2) {
          p.x = wf[0] + Math.sin(p.phase * 5.0 + tSec) * 0.92;
          p.y = wf[1] - 0.15;
          p.z = wf[2] + 0.08;
        }
        p.a = clamp01((p.y + 8.2) / 4.8) * 0.45;
      } else if (p.type === 1) {
        if (p.orbitR < 0) {
          // Rising cozy Campfire Embers drifting upward from the meadow hearth!
          const cf = this.geometry.campfirePos;
          const r = -p.orbitR;
          p.y += p.vy * dt;
          if (p.y > cf[1] + 4.2) {
            p.y = cf[1] + 0.1;
          }
          const frac = clamp01((p.y - cf[1]) / 4.2);
          p.x = cf[0] + Math.sin(tSec * 2.2 + p.phase) * (r + frac * 0.45);
          p.z = cf[2] + Math.cos(tSec * 1.8 + p.phase) * (r + frac * 0.45);
          p.a = Math.sin(frac * Math.PI) * 0.95 * (1 - diveT * 0.8);
        } else {
          // Gentle Warm Fireflies orbiting near lanterns
          const lan = this.geometry.lanternLights[i % 5];
          const ang = p.orbitAng + tSec * 0.28;
          p.x = lan[0] + Math.cos(ang) * p.orbitR;
          p.z = lan[2] + Math.sin(ang) * p.orbitR;
          p.y = p.baseY + Math.sin(tSec * 1.2 + p.phase) * 0.85;
          p.a = (0.45 + 0.55 * (Math.sin(tSec * 2.8 + p.phase) * 0.5 + 0.5)) * (1 - diveT * 0.8);
        }
      } else {
        // Type 3: Beacon Charge Spirals -> Blazing Upward Ascent Streaks!
        if (beamPower < 0.05) {
          // Converging inward spiral toward Beacon core before ignition (3.1s - 4.6s)
          const r = lerp(p.orbitR, 0.35, easeInCubic(chargeT));
          const ang = p.orbitAng + tSec * (1.4 + chargeT * 4.2);
          p.x = beacon[0] + Math.cos(ang) * r;
          p.z = beacon[2] + Math.sin(ang) * r;
          p.y = lerp(beacon[1] - 1.2 + p.baseY * 4.5, beacon[1] + 0.25, chargeT * 0.85) +
            Math.sin(tSec * 3.0 + p.phase) * 0.25;
          p.a = chargeT * 0.95;
        } else {
          // Blazing upward rocket along the Beacon Beam!
          const cycle = (p.baseY + (tSec - 4.6) * (0.35 + (i % 5) * 0.12) * (1 + diveT * 1.4)) % 1.0;
          const r = 0.48 + (i % 6) * 0.22 + diveT * 0.4;
          const ang = p.orbitAng + tSec * 2.8 + cycle * 6.0;
          p.x = beacon[0] + Math.cos(ang) * r;
          p.z = beacon[2] + Math.sin(ang) * r;
          p.y = beacon[1] + cycle * (28.0 + diveT * 24.0);
          p.a = Math.sin(cycle * Math.PI) * beamPower * 0.95;
        }
      }

      const off = i * 9;
      this.particleData[off] = p.x;
      this.particleData[off + 1] = p.y;
      this.particleData[off + 2] = p.z;
      this.particleData[off + 3] = p.r;
      this.particleData[off + 4] = p.g;
      this.particleData[off + 5] = p.b;
      this.particleData[off + 6] = p.a;
      this.particleData[off + 7] = p.size;
      this.particleData[off + 8] = p.type;
    }

    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.particleVbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.particleData);
  }

  private computeCamera(elapsedMs: number, aspect: number): {
    eye: Vec3;
    target: Vec3;
    fovDeg: number;
  } {
    const tNorm = clamp01(elapsedMs / INTRO_TIMELINE.SILENCE_MS);
    const portraitBoost = clamp01((1.25 - aspect) / 0.72);
    const distScale = lerp(1.0, 1.46, portraitBoost);
    const fovBonus = lerp(0.0, 7.5, portraitBoost);

    // Single continuous C1 Catmull-Rom Spline — zero velocity pauses between acts!
    const eyeKnots: readonly Vec3[] = [
      [-13.2 * distScale, 4.5, 22.6 * distScale], // s=0: Wide establishing Cherry Sanctuary crane
      [-4.2 * distScale, 6.2, 18.2 * distScale],  // s=1: Sweeping smoothly across campfire & blossoms
      [5.2 * distScale, 5.1, 14.2 * distScale],   // s=2: Hero Open-Sky Shrine shot at Beacon Ignition
      [3.5 * distScale, 7.2, 8.2 * distScale],    // s=3: Smooth upward sweep beside blazing Beam
      [1.15, 23.0, 2.75],                         // s=4: Soaring straight up into starry sky
    ];
    const targetKnots: readonly Vec3[] = [
      [-0.6, 3.6, -0.4],
      [-0.4, 3.9, -0.4],
      [-0.2, 4.4, -0.1],
      [0.5, 11.0, 0.5],
      [0.5, 48.0, 0.5],
    ];
    const fovKnots: readonly number[] = [
      45 + fovBonus,
      44 + fovBonus,
      43 + fovBonus,
      50 + fovBonus * 0.65,
      65,
    ];

    // Smooth monotonic time curve: gentle opening glide, steady sweep through ignition (t~0.59 -> s~2.0),
    // accelerating smoothly into the soaring sky dive without ever hitting zero velocity!
    const s = 4.0 * (tNorm * 0.72 + tNorm * tNorm * 0.28);
    const eye = sampleSplineVec3(eyeKnots, s);
    const target = sampleSplineVec3(targetKnots, s);
    const fovDeg = sampleSplineScalar(fovKnots, s);

    // Subtle organic handheld camera impulse when the Beacon blasts skyward at 4.6s
    if (elapsedMs >= INTRO_TIMELINE.IGNITE_MS && elapsedMs < INTRO_TIMELINE.IGNITE_MS + 360) {
      const age = (elapsedMs - INTRO_TIMELINE.IGNITE_MS) / 1000;
      const damp = Math.exp(-age * 13.0);
      eye[0] += Math.sin(age * 42.0) * 0.06 * damp;
      eye[1] += Math.cos(age * 36.0) * 0.08 * damp;
    }

    return { eye, target, fovDeg };
  }

  render(elapsedMs: number, dtSec: number) {
    if (this.disposed || !this.sceneFbo) return;
    const gl = this.gl;
    const tSec = elapsedMs / 1000;
    const aspect = this.fbWidth / Math.max(1, this.fbHeight);

    // Timeline lighting & beam energy curves
    const fadeIn = smoothstep(0, 620, elapsedMs);
    const chargeT = smoothstep(3200, INTRO_TIMELINE.IGNITE_MS, elapsedMs);
    const igniteT = smoothstep(INTRO_TIMELINE.IGNITE_MS, INTRO_TIMELINE.IGNITE_MS + 380, elapsedMs);
    const beaconPower = chargeT * 0.38 + easeOutQuart(igniteT) * 0.62;
    const beamHeight = easeOutQuart(igniteT) * 68.0;
    const diveT = smoothstep(INTRO_TIMELINE.DIVE_MS + 150, INTRO_TIMELINE.SILENCE_MS - 40, elapsedMs);
    const diveGlowT = smoothstep(INTRO_TIMELINE.DIVE_MS + 650, INTRO_TIMELINE.SILENCE_MS - 40, elapsedMs);
    const silenceOut = 1.0 - smoothstep(INTRO_TIMELINE.SILENCE_MS - 120, INTRO_TIMELINE.SILENCE_MS + 40, elapsedMs);
    const postBurst = elapsedMs >= INTRO_TIMELINE.BURST_MS;

    // Camera matrices
    const { eye, target, fovDeg } = this.computeCamera(
      Math.min(elapsedMs, INTRO_TIMELINE.SILENCE_MS),
      aspect,
    );
    const view = mat4LookAt(eye, target, [0, 1, 0]);
    const proj = mat4Perspective((fovDeg * Math.PI) / 180, aspect, 0.6, 160.0);
    const viewProj = mat4Multiply(proj, view);
    const invViewProj = mat4Invert(viewProj);

    // Update 3D particles
    this.updateParticles(tSec, dtSec, chargeT, easeOutQuart(igniteT), diveT);

    // ── PASS 1: Static Pre-Baked Moonlight Directional Shadow Map (re-baked once on atlas upgrade) ──
    if (this.shadowDirty && !postBurst) {
      this.shadowDirty = false;
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFbo);
      gl.viewport(0, 0, this.shadowSize, this.shadowSize);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.BLEND);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.8, 3.5);

      gl.useProgram(this.shadowProg);
      gl.uniformMatrix4fv(this.locs.shadow.lightVP, false, this.lightVP);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.albedoTex);
      gl.uniform1i(this.locs.shadow.albedo, 0);

      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      gl.bindVertexArray(this.opaqueMesh.vao);
      gl.drawElements(gl.TRIANGLES, this.opaqueMesh.indexCount, gl.UNSIGNED_INT, 0);

      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(this.cutoutMesh.vao);
      gl.drawElements(gl.TRIANGLES, this.cutoutMesh.indexCount, gl.UNSIGNED_INT, 0);
      gl.disable(gl.POLYGON_OFFSET_FILL);
    }

    // ── PASS 2: Render Main HDR Scene into Offscreen Scene FBO ──
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sceneFbo);
    gl.viewport(0, 0, this.fbWidth, this.fbHeight);
    gl.depthMask(true); // CRITICAL: gl.clear(DEPTH_BUFFER_BIT) is ignored when depthMask is false!
    gl.clearColor(0.01, 0.02, 0.05, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // 2a. Night Skybox
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    gl.useProgram(this.skyProg);
    gl.uniformMatrix4fv(this.locs.sky.invVP, false, invViewProj);
    gl.uniform3fv(this.locs.sky.camPos, eye);
    gl.uniform3fv(this.locs.sky.moonDir, MOON_DIR);
    gl.uniform1f(this.locs.sky.time, tSec);
    gl.uniform1f(this.locs.sky.beaconPow, beaconPower);
    gl.uniform1f(this.locs.sky.hdrEnc, this.hdrEncode);
    gl.bindVertexArray(this.emptyVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (!postBurst) {
      // 2b. Opaque & Cutout Voxels
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.BLEND);

      gl.useProgram(this.voxelProg);
      gl.uniformMatrix4fv(this.locs.voxel.vp, false, viewProj);
      gl.uniformMatrix4fv(this.locs.voxel.lightVP, false, this.lightVP);
      gl.uniform1f(this.locs.voxel.time, tSec);
      gl.uniform3fv(this.locs.voxel.camPos, eye);
      gl.uniform3fv(this.locs.voxel.moonDir, MOON_DIR);
      gl.uniform3fv(this.locs.voxel.lanterns, this.flatLanterns);
      gl.uniform3fv(this.locs.voxel.beaconPos, this.geometry.beaconPos);
      gl.uniform1f(this.locs.voxel.beaconPow, beaconPower);
      gl.uniform1f(this.locs.voxel.hdrEnc, this.hdrEncode);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.albedoTex);
      gl.uniform1i(this.locs.voxel.albedo, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.pbrTex);
      gl.uniform1i(this.locs.voxel.pbr, 1);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, this.shadowDepthTex);
      gl.uniform1i(this.locs.voxel.shadow, 2);

      gl.uniform1f(this.locs.voxel.cutout, 0.0);
      gl.uniform1f(this.locs.voxel.translucent, 0.0);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      gl.bindVertexArray(this.opaqueMesh.vao);
      gl.drawElements(gl.TRIANGLES, this.opaqueMesh.indexCount, gl.UNSIGNED_INT, 0);

      gl.uniform1f(this.locs.voxel.cutout, 1.0);
      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(this.cutoutMesh.vao);
      gl.drawElements(gl.TRIANGLES, this.cutoutMesh.indexCount, gl.UNSIGNED_INT, 0);

      // 2c. Translucent Beacon Glass Shell
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.enable(gl.CULL_FACE);
      gl.uniform1f(this.locs.voxel.cutout, 0.0);
      gl.uniform1f(this.locs.voxel.translucent, 1.0);
      gl.bindVertexArray(this.translucentMesh.vao);
      gl.drawElements(gl.TRIANGLES, this.translucentMesh.indexCount, gl.UNSIGNED_INT, 0);

      // 2d. Animated BSL/Complementary Shader Water + Cascading Cliff Waterfall
      gl.disable(gl.CULL_FACE);
      gl.useProgram(this.waterProg);
      gl.uniformMatrix4fv(this.locs.water.vp, false, viewProj);
      gl.uniform1f(this.locs.water.time, tSec);
      gl.uniform3fv(this.locs.water.camPos, eye);
      gl.uniform3fv(this.locs.water.moonDir, MOON_DIR);
      gl.uniform3fv(this.locs.water.lanterns, this.flatLanterns);
      gl.uniform3fv(this.locs.water.beaconPos, this.geometry.beaconPos);
      gl.uniform1f(this.locs.water.beaconPow, beaconPower);
      gl.uniform1f(this.locs.water.hdrEnc, this.hdrEncode);
      gl.bindVertexArray(this.waterMesh.vao);
      gl.drawElements(gl.TRIANGLES, this.waterMesh.indexCount, gl.UNSIGNED_INT, 0);

      // 2e. Dual-Layer Rotating Minecraft Beacon Beam
      if (beamHeight > 0.1) {
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.disable(gl.CULL_FACE);
        gl.useProgram(this.beamProg);
        gl.uniformMatrix4fv(this.locs.beam.vp, false, viewProj);
        gl.uniform3fv(this.locs.beam.beaconPos, this.geometry.beaconPos);
        gl.uniform3fv(this.locs.beam.camPos, eye);
        gl.uniform1f(this.locs.beam.time, tSec);
        gl.uniform1f(this.locs.beam.height, beamHeight);
        gl.uniform1f(this.locs.beam.intensity, easeOutQuart(igniteT));
        gl.uniform1f(this.locs.beam.hdrEnc, this.hdrEncode);
        gl.bindVertexArray(this.beamMesh.vao);

        gl.uniform1f(this.locs.beam.radius, 0.22 + diveT * 0.25);
        gl.uniform1f(this.locs.beam.spin, 2.1);
        gl.uniform1f(this.locs.beam.outer, 0.0);
        gl.drawElements(gl.TRIANGLES, this.beamMesh.indexCount, gl.UNSIGNED_INT, 0);

        gl.uniform1f(this.locs.beam.radius, 0.42 + diveT * 0.48);
        gl.uniform1f(this.locs.beam.spin, -1.35);
        gl.uniform1f(this.locs.beam.outer, 1.0);
        gl.drawElements(gl.TRIANGLES, this.beamMesh.indexCount, gl.UNSIGNED_INT, 0);
      }

      // 2f. 3D Depth-Tested Particles
      gl.useProgram(this.particleProg);
      gl.uniformMatrix4fv(this.locs.particle.vp, false, viewProj);
      gl.uniform1f(this.locs.particle.scale, this.fbHeight * 0.56);
      gl.uniform1f(this.locs.particle.time, tSec);
      gl.uniform1f(this.locs.particle.hdrEnc, this.hdrEncode);
      gl.bindVertexArray(this.particleVao);

      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.POINTS, 0, this.alphaParticleCount);

      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.drawArrays(
        gl.POINTS,
        this.alphaParticleCount,
        this.particles.length - this.alphaParticleCount,
      );
    }

    // ── PASS 3: Quarter-Res Dual-Pass Gaussian HDR Bloom ──
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    gl.bindVertexArray(this.emptyVao);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.bloomFboA);
    gl.viewport(0, 0, this.bloomW, this.bloomH);
    gl.useProgram(this.brightProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.sceneColorTex);
    gl.uniform1i(this.locs.bright.scene, 0);
    gl.uniform1f(this.locs.bright.hdrDec, this.hdrDecode);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.useProgram(this.blurProg);
    gl.uniform1i(this.locs.blur.tex, 0);

    for (let pass = 0; pass < 2; pass += 1) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.bloomFboB);
      gl.bindTexture(gl.TEXTURE_2D, this.bloomTexA);
      gl.uniform2f(this.locs.blur.dir, 1.0, 0.0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.bindFramebuffer(gl.FRAMEBUFFER, this.bloomFboA);
      gl.bindTexture(gl.TEXTURE_2D, this.bloomTexB);
      gl.uniform2f(this.locs.blur.dir, 0.0, 1.0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    // ── PASS 4: Final ACES Filmic Tone-Mapped Composite to Screen ──
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.fbWidth, this.fbHeight);
    gl.useProgram(this.compositeProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.sceneColorTex);
    gl.uniform1i(this.locs.composite.scene, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.bloomTexA);
    gl.uniform1i(this.locs.composite.bloom, 1);
    gl.uniform1f(this.locs.composite.hdrDec, this.hdrDecode);
    gl.uniform1f(this.locs.composite.bloomStr, 0.68 + beaconPower * 0.26);
    gl.uniform1f(
      this.locs.composite.exp,
      postBurst ? 0.62 : 1.12 * (0.14 + 0.86 * silenceOut),
    );
    gl.uniform1f(
      this.locs.composite.diveGlow,
      postBurst ? 0.0 : diveGlowT * silenceOut,
    );
    gl.uniform1f(this.locs.composite.fadeIn, fadeIn);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindVertexArray(null);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    const gl = this.gl;
    this.destroyOffscreenTargets();

    const delMesh = (m: GpuMesh) => {
      gl.deleteVertexArray(m.vao);
      gl.deleteBuffer(m.vbo);
      gl.deleteBuffer(m.ibo);
    };
    delMesh(this.opaqueMesh);
    delMesh(this.cutoutMesh);
    delMesh(this.translucentMesh);
    delMesh(this.waterMesh);
    delMesh(this.beamMesh);

    gl.deleteVertexArray(this.emptyVao);
    gl.deleteVertexArray(this.particleVao);
    gl.deleteBuffer(this.particleVbo);
    gl.deleteTexture(this.albedoTex);
    gl.deleteTexture(this.pbrTex);
    gl.deleteFramebuffer(this.shadowFbo);
    gl.deleteTexture(this.shadowDepthTex);

    gl.deleteProgram(this.shadowProg);
    gl.deleteProgram(this.skyProg);
    gl.deleteProgram(this.voxelProg);
    gl.deleteProgram(this.waterProg);
    gl.deleteProgram(this.beamProg);
    gl.deleteProgram(this.particleProg);
    gl.deleteProgram(this.brightProg);
    gl.deleteProgram(this.blurProg);
    gl.deleteProgram(this.compositeProg);
  }
}
