'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import useMotionPreference from '../useMotionPreference';
import {
  ASCII_PALETTES,
  ASCII_PRESETS,
  computeAdaptiveGrid,
  computeMorphPhase,
  safeZoneIndex,
} from './asciiConfig.mjs';
import {
  ASCII_COMPOSITE_FRAGMENT_SHADER,
  ASCII_FIELD_FRAGMENT_SHADER,
  ASCII_VERTEX_SHADER,
} from './asciiShaders.mjs';
import { renderAsciiFrame2D } from './asciiCanvas2D.mjs';

export type AsciiSceneMode =
  | 'hero-morph'
  | 'horizon'
  | 'wave'
  | 'planet'
  | 'voxel'
  | 'emblem'
  | 'blocks';
export type AsciiDensity = 'low' | 'medium' | 'high' | 'auto';
export type AsciiSafeZone = 'left' | 'center' | 'right' | 'none';
export type AsciiPaletteMode = 'dark' | 'light';
export type AsciiRendererKind = 'webgl' | 'canvas2d' | 'static';

interface AsciiConfig {
  charset: string;
  fontSize: number;
  density: AsciiDensity;
  brightness: number;
  speed: number;
  scene: AsciiSceneMode;
  palette: AsciiPaletteMode;
  accentTint: readonly [number, number, number];
  baseTint: readonly [number, number, number];
  indigoTint: readonly [number, number, number];
  orangeTint: readonly [number, number, number];
  safeZone: AsciiSafeZone;
  interactive: boolean;
  scrollLinked: boolean;
}

export interface AsciiBackgroundProps {
  preset?: keyof typeof ASCII_PRESETS;
  scene?: AsciiSceneMode;
  palette?: AsciiPaletteMode;
  charset?: string;
  density?: AsciiDensity;
  fontSize?: number;
  brightness?: number;
  speed?: number;
  safeZone?: AsciiSafeZone;
  interactive?: boolean;
  scrollLinked?: boolean;
  className?: string;
  /** Accessible label for meaningful illustrations; omit for purely decorative artwork. */
  ariaLabel?: string;
  /** Initial static seed time (seconds) for deterministic reduced-motion framing. */
  staticTime?: number;
}

interface WebGLState {
  gl: WebGLRenderingContext;
  fieldProgram: WebGLProgram;
  compositeProgram: WebGLProgram;
  buffer: WebGLBuffer;
  atlasTexture: WebGLTexture;
  fieldTexture: WebGLTexture;
  fieldFbo: WebGLFramebuffer;
  fboCols: number;
  fboRows: number;
  fieldUniforms: {
    resolution: WebGLUniformLocation | null;
    time: WebGLUniformLocation | null;
    fromScene: WebGLUniformLocation | null;
    toScene: WebGLUniformLocation | null;
    blend: WebGLUniformLocation | null;
    dissolve: WebGLUniformLocation | null;
    mouse: WebGLUniformLocation | null;
    scroll: WebGLUniformLocation | null;
    brightness: WebGLUniformLocation | null;
    safeZone: WebGLUniformLocation | null;
    lightMode: WebGLUniformLocation | null;
    heroBlocks: WebGLUniformLocation | null;
    baseTint: WebGLUniformLocation | null;
    accentTint: WebGLUniformLocation | null;
    indigoTint: WebGLUniformLocation | null;
    orangeTint: WebGLUniformLocation | null;
  };
  compositeUniforms: {
    fieldTex: WebGLUniformLocation | null;
    atlas: WebGLUniformLocation | null;
    glyphCount: WebGLUniformLocation | null;
    grid: WebGLUniformLocation | null;
    lightMode: WebGLUniformLocation | null;
  };
}

const glyphAtlasCache = new Map<string, HTMLCanvasElement>();

function getGlyphAtlas(charset: string): HTMLCanvasElement {
  const cached = glyphAtlasCache.get(charset);
  if (cached) return cached;

  const tileW = 32;
  const tileH = 48;
  const atlas = document.createElement('canvas');
  atlas.width = tileW * charset.length;
  atlas.height = tileH;
  const ctx = atlas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, atlas.width, atlas.height);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 32px "Geist Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < charset.length; i++) {
      ctx.fillText(charset[i], i * tileW + tileW * 0.5, tileH * 0.52);
    }
  }
  glyphAtlasCache.set(charset, atlas);
  return atlas;
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function linkProgram(gl: WebGLRenderingContext, vsSource: string, fsSource: string): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.bindAttribLocation(program, 0, 'a_position');
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function disposeWebGLState(state: WebGLState) {
  const { gl, fieldProgram, compositeProgram, buffer, atlasTexture, fieldTexture, fieldFbo } = state;
  gl.deleteFramebuffer(fieldFbo);
  gl.deleteTexture(fieldTexture);
  gl.deleteTexture(atlasTexture);
  gl.deleteBuffer(buffer);
  gl.deleteProgram(fieldProgram);
  gl.deleteProgram(compositeProgram);
}

function initWebGL(canvas: HTMLCanvasElement, charset: string): WebGLState | null {
  const contextOptions: WebGLContextAttributes = {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  };

  const gl =
    (canvas.getContext('webgl2', contextOptions) as WebGLRenderingContext | null) ??
    (canvas.getContext('webgl', contextOptions) as WebGLRenderingContext | null);
  if (!gl) return null;

  const fieldProgram = linkProgram(gl, ASCII_VERTEX_SHADER, ASCII_FIELD_FRAGMENT_SHADER);
  const compositeProgram = linkProgram(gl, ASCII_VERTEX_SHADER, ASCII_COMPOSITE_FRAGMENT_SHADER);
  if (!fieldProgram || !compositeProgram) {
    if (fieldProgram) gl.deleteProgram(fieldProgram);
    if (compositeProgram) gl.deleteProgram(compositeProgram);
    return null;
  }

  const buffer = gl.createBuffer();
  const atlasTexture = gl.createTexture();
  const fieldTexture = gl.createTexture();
  const fieldFbo = gl.createFramebuffer();
  if (!buffer || !atlasTexture || !fieldTexture || !fieldFbo) {
    if (fieldFbo) gl.deleteFramebuffer(fieldFbo);
    if (fieldTexture) gl.deleteTexture(fieldTexture);
    if (atlasTexture) gl.deleteTexture(atlasTexture);
    if (buffer) gl.deleteBuffer(buffer);
    gl.deleteProgram(fieldProgram);
    gl.deleteProgram(compositeProgram);
    return null;
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const atlasCanvas = getGlyphAtlas(charset);
  gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);

  const initCols = 64;
  const initRows = 64;
  gl.bindTexture(gl.TEXTURE_2D, fieldTexture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, initCols, initRows, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

  gl.bindFramebuffer(gl.FRAMEBUFFER, fieldFbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fieldTexture, 0);
  const fboOk = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  if (!fboOk) {
    gl.deleteFramebuffer(fieldFbo);
    gl.deleteTexture(fieldTexture);
    gl.deleteTexture(atlasTexture);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(fieldProgram);
    gl.deleteProgram(compositeProgram);
    return null;
  }

  return {
    gl,
    fieldProgram,
    compositeProgram,
    buffer,
    atlasTexture,
    fieldTexture,
    fieldFbo,
    fboCols: initCols,
    fboRows: initRows,
    fieldUniforms: {
      resolution: gl.getUniformLocation(fieldProgram, 'u_resolution'),
      time: gl.getUniformLocation(fieldProgram, 'u_time'),
      fromScene: gl.getUniformLocation(fieldProgram, 'u_fromScene'),
      toScene: gl.getUniformLocation(fieldProgram, 'u_toScene'),
      blend: gl.getUniformLocation(fieldProgram, 'u_blend'),
      dissolve: gl.getUniformLocation(fieldProgram, 'u_dissolve'),
      mouse: gl.getUniformLocation(fieldProgram, 'u_mouse'),
      scroll: gl.getUniformLocation(fieldProgram, 'u_scroll'),
      brightness: gl.getUniformLocation(fieldProgram, 'u_brightness'),
      safeZone: gl.getUniformLocation(fieldProgram, 'u_safeZone'),
      lightMode: gl.getUniformLocation(fieldProgram, 'u_lightMode'),
      heroBlocks: gl.getUniformLocation(fieldProgram, 'u_heroBlocks'),
      baseTint: gl.getUniformLocation(fieldProgram, 'u_baseTint'),
      accentTint: gl.getUniformLocation(fieldProgram, 'u_accentTint'),
      indigoTint: gl.getUniformLocation(fieldProgram, 'u_indigoTint'),
      orangeTint: gl.getUniformLocation(fieldProgram, 'u_orangeTint'),
    },
    compositeUniforms: {
      fieldTex: gl.getUniformLocation(compositeProgram, 'u_fieldTex'),
      atlas: gl.getUniformLocation(compositeProgram, 'u_atlas'),
      glyphCount: gl.getUniformLocation(compositeProgram, 'u_glyphCount'),
      grid: gl.getUniformLocation(compositeProgram, 'u_grid'),
      lightMode: gl.getUniformLocation(compositeProgram, 'u_lightMode'),
    },
  };
}

export default function AsciiBackground({
  preset = 'hero',
  scene,
  palette,
  charset,
  density,
  fontSize,
  brightness,
  speed,
  safeZone,
  interactive,
  scrollLinked,
  className,
  ariaLabel,
  staticTime = 2.4,
}: AsciiBackgroundProps) {
  const config = useMemo<AsciiConfig>(() => {
    const base = ASCII_PRESETS[preset];
    const resolvedPalette = (palette ?? base.palette) as AsciiPaletteMode;
    const pal = ASCII_PALETTES[resolvedPalette];
    return {
      charset: charset ?? base.charset,
      fontSize: fontSize ?? base.fontSize,
      density: (density ?? base.density) as AsciiDensity,
      brightness: brightness ?? base.brightness,
      speed: speed ?? base.speed,
      scene: (scene ?? base.scene) as AsciiSceneMode,
      palette: resolvedPalette,
      accentTint: pal.accentTint as unknown as readonly [number, number, number],
      baseTint: pal.baseTint as unknown as readonly [number, number, number],
      indigoTint: pal.indigoTint as unknown as readonly [number, number, number],
      orangeTint: pal.orangeTint as unknown as readonly [number, number, number],
      safeZone: (safeZone ?? base.safeZone) as AsciiSafeZone,
      interactive: interactive ?? base.interactive,
      scrollLinked: scrollLinked ?? base.scrollLinked,
    };
  }, [preset, palette, charset, fontSize, density, brightness, speed, scene, safeZone, interactive, scrollLinked]);

  const reduceMotion = useMotionPreference();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rendererKind, setRendererKind] = useState<AsciiRendererKind>('static');

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let disposed = false;
    let initialized = false;
    let rafId = 0;
    let initTimer = 0;
    let idleId = 0;
    let isVisible = typeof IntersectionObserver === 'undefined';
    let isTabVisible = typeof document !== 'undefined' ? document.visibilityState !== 'hidden' : true;
    let qualityStep = 0;
    let slowFrames = 0;
    let resumeSkipFrames = 2;
    let lastTimestamp = 0;
    let lastDrawTime = 0;
    let elapsed = staticTime;

    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
    let scrollTarget = 0;
    let scrollCurrent = 0;

    let webgl: WebGLState | null = null;
    let ctx2d: CanvasRenderingContext2D | null = null;

    let cachedW = container.clientWidth || window.innerWidth;
    let cachedH = container.clientHeight || window.innerHeight;
    let layoutDirty = true;
    let currentGrid = computeAdaptiveGrid(
      {
        width: cachedW,
        height: cachedH,
        devicePixelRatio: window.devicePixelRatio || 1,
        qualityStep: 0,
      },
      config,
    );
    let currentTargetW = 1;
    let currentTargetH = 1;

    const syncCanvasSize = () => {
      if (!layoutDirty) return;
      layoutDirty = false;
      const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { deviceMemory?: number }) : undefined;
      currentGrid = computeAdaptiveGrid(
        {
          width: cachedW,
          height: cachedH,
          devicePixelRatio: window.devicePixelRatio || 1,
          hardwareConcurrency: nav?.hardwareConcurrency,
          deviceMemory: nav?.deviceMemory,
          qualityStep,
        },
        config,
      );
      currentTargetW = Math.max(1, Math.round(cachedW * currentGrid.dpr));
      currentTargetH = Math.max(1, Math.round(cachedH * currentGrid.dpr));
      if (canvas.width !== currentTargetW || canvas.height !== currentTargetH) {
        canvas.width = currentTargetW;
        canvas.height = currentTargetH;
      }
      if (webgl && (webgl.fboCols !== currentGrid.cols || webgl.fboRows !== currentGrid.rows)) {
        const { gl } = webgl;
        webgl.fboCols = currentGrid.cols;
        webgl.fboRows = currentGrid.rows;
        gl.bindTexture(gl.TEXTURE_2D, webgl.fieldTexture);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          currentGrid.cols,
          currentGrid.rows,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          null,
        );
      }
    };

    const drawFrame = (timeSeconds: number) => {
      if (!initialized) return;
      syncCanvasSize();
      const morph = computeMorphPhase(timeSeconds, config.scene, scrollCurrent);

      if (webgl) {
        const { gl, fieldProgram, compositeProgram, fieldUniforms, compositeUniforms } = webgl;

        // Pass 1: raymarch SDF at cols x rows resolution into offscreen FBO.
        gl.bindFramebuffer(gl.FRAMEBUFFER, webgl.fieldFbo);
        gl.viewport(0, 0, currentGrid.cols, currentGrid.rows);
        gl.disable(gl.BLEND);
        gl.useProgram(fieldProgram);
        gl.uniform2f(fieldUniforms.resolution, currentTargetW, currentTargetH);
        gl.uniform1f(fieldUniforms.time, timeSeconds);
        gl.uniform1f(fieldUniforms.fromScene, morph.fromScene);
        gl.uniform1f(fieldUniforms.toScene, morph.toScene);
        gl.uniform1f(fieldUniforms.blend, morph.blend);
        gl.uniform1f(fieldUniforms.dissolve, morph.dissolve);
        gl.uniform2f(fieldUniforms.mouse, pointer.x, pointer.y);
        gl.uniform1f(fieldUniforms.scroll, scrollCurrent);
        gl.uniform1f(fieldUniforms.brightness, config.brightness);
        gl.uniform1f(fieldUniforms.safeZone, safeZoneIndex(config.safeZone));
        gl.uniform1f(fieldUniforms.lightMode, config.palette === 'light' ? 1.0 : 0.0);
        gl.uniform1f(fieldUniforms.heroBlocks, config.scene === 'hero-morph' ? 1.0 : 0.0);
        gl.uniform3f(fieldUniforms.baseTint, config.baseTint[0], config.baseTint[1], config.baseTint[2]);
        gl.uniform3f(fieldUniforms.accentTint, config.accentTint[0], config.accentTint[1], config.accentTint[2]);
        gl.uniform3f(fieldUniforms.indigoTint, config.indigoTint[0], config.indigoTint[1], config.indigoTint[2]);
        gl.uniform3f(fieldUniforms.orangeTint, config.orangeTint[0], config.orangeTint[1], config.orangeTint[2]);
        gl.drawArrays(gl.TRIANGLES, 0, 6);

        // Pass 2: composite crisp glyph atlas over screen-resolution canvas.
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, currentTargetW, currentTargetH);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(compositeProgram);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, webgl.fieldTexture);
        gl.uniform1i(compositeUniforms.fieldTex, 0);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, webgl.atlasTexture);
        gl.uniform1i(compositeUniforms.atlas, 1);
        gl.uniform1f(compositeUniforms.glyphCount, config.charset.length);
        gl.uniform2f(compositeUniforms.grid, currentGrid.cols, currentGrid.rows);
        gl.uniform1f(compositeUniforms.lightMode, config.palette === 'light' ? 1.0 : 0.0);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        return;
      }

      if (ctx2d) {
        renderAsciiFrame2D(
          ctx2d,
          currentTargetW,
          currentTargetH,
          currentGrid,
          config,
          timeSeconds,
          pointer.x,
          pointer.y,
          scrollCurrent,
        );
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTimestamp = 0;
    };

    const tick = (now: number) => {
      if (disposed || !initialized || !isVisible || !isTabVisible || reduceMotion) {
        stopLoop();
        return;
      }

      if (lastTimestamp === 0) {
        lastTimestamp = now;
      }
      const deltaMs = Math.min(64, Math.max(0, now - lastTimestamp));
      lastTimestamp = now;

      if (resumeSkipFrames > 0) {
        resumeSkipFrames -= 1;
      } else if (deltaMs > 46 && qualityStep < 2) {
        slowFrames += 1;
        if (slowFrames >= 30) {
          qualityStep += 1;
          slowFrames = 0;
          layoutDirty = true;
        }
      } else if (slowFrames > 0) {
        slowFrames = Math.max(0, slowFrames - 1);
      }

      const dtSec = deltaMs / 1000;
      elapsed += dtSec * config.speed;

      const pointerDamp = 1 - Math.exp(-3.2 * dtSec);
      pointer.x += (pointer.targetX - pointer.x) * pointerDamp;
      pointer.y += (pointer.targetY - pointer.y) * pointerDamp;

      const scrollDamp = 1 - Math.exp(-8 * dtSec);
      scrollCurrent += (scrollTarget - scrollCurrent) * scrollDamp;

      // Cap ASCII rendering to ~30fps so 60Hz/120Hz displays never waste GPU/CPU cycles
      const minFrameInterval = webgl ? 32 : 40;
      if (now - lastDrawTime >= minFrameInterval) {
        lastDrawTime = now;
        drawFrame(elapsed);
      }
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (disposed || !initialized || reduceMotion || !isVisible || !isTabVisible || rafId) return;
      resumeSkipFrames = 2;
      rafId = requestAnimationFrame(tick);
    };

    const ensureInitialized = () => {
      if (disposed || initialized) return;
      initialized = true;
      layoutDirty = true;

      if (reduceMotion) {
        ctx2d = canvas.getContext('2d');
        setRendererKind('static');
        if (ctx2d) drawFrame(staticTime);
        return;
      }

      webgl = initWebGL(canvas, config.charset);
      if (webgl) {
        setRendererKind('webgl');
        drawFrame(elapsed);
        startLoop();
      } else {
        ctx2d = canvas.getContext('2d');
        setRendererKind('canvas2d');
        if (ctx2d) {
          drawFrame(elapsed);
          startLoop();
        }
      }
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      stopLoop();
      if (webgl) {
        disposeWebGLState(webgl);
        webgl = null;
      }
      setRendererKind('static');
    };

    const onContextRestored = () => {
      if (disposed || reduceMotion) return;
      initialized = false;
      if (isVisible) {
        ensureInitialized();
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!config.interactive || reduceMotion || event.pointerType === 'touch') return;
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
      pointer.targetX = Math.max(-1, Math.min(1, nx));
      pointer.targetY = Math.max(-1, Math.min(1, ny));
    };

    const onPointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    };

    const onScroll = () => {
      if (!config.scrollLinked) return;
      const maxScroll = Math.max(1, window.innerHeight * 1.4);
      scrollTarget = Math.max(0, Math.min(1.5, window.scrollY / maxScroll));
    };

    const onVisibilityChange = () => {
      isTabVisible = document.visibilityState !== 'hidden';
      if (isTabVisible) startLoop();
      else stopLoop();
    };

    const scheduleInit = () => {
      if (disposed || initialized || initTimer || idleId) return;
      const run = () => {
        initTimer = 0;
        idleId = 0;
        if (!disposed && isVisible) {
          ensureInitialized();
        }
      };
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (typeof win.requestIdleCallback === 'function') {
        idleId = win.requestIdleCallback(run, { timeout: 220 });
      } else {
        initTimer = window.setTimeout(run, 120);
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries.some((entry) => entry.isIntersecting);
              if (isVisible) {
                if (!initialized) {
                  scheduleInit();
                } else if (reduceMotion) {
                  drawFrame(staticTime);
                } else {
                  startLoop();
                }
              } else {
                stopLoop();
              }
            },
            { rootMargin: '40px 0px 40px 0px', threshold: 0.01 },
          )
        : null;

    observer?.observe(container);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver((entries) => {
            const entry = entries[entries.length - 1];
            const nextW = entry?.contentRect.width || container.clientWidth || window.innerWidth;
            const nextH = entry?.contentRect.height || container.clientHeight || window.innerHeight;
            if (Math.abs(nextW - cachedW) >= 1 || Math.abs(nextH - cachedH) >= 1) {
              cachedW = nextW;
              cachedH = nextH;
              layoutDirty = true;
              if (!disposed && initialized) {
                drawFrame(reduceMotion ? staticTime : elapsed);
              }
            }
          })
        : null;
    resizeObserver?.observe(container);

    canvas.addEventListener('webglcontextlost', onContextLost, false);
    canvas.addEventListener('webglcontextrestored', onContextRestored, false);
    document.addEventListener('visibilitychange', onVisibilityChange);
    if (config.interactive) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }
    if (config.scrollLinked) {
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
      scrollCurrent = scrollTarget;
    }

    if (isVisible) {
      scheduleInit();
    }

    return () => {
      disposed = true;
      window.clearTimeout(initTimer);
      const win = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (idleId && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      stopLoop();
      observer?.disconnect();
      resizeObserver?.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost, false);
      canvas.removeEventListener('webglcontextrestored', onContextRestored, false);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);

      if (webgl) {
        disposeWebGLState(webgl);
        webgl = null;
      }
    };
  }, [config, reduceMotion, staticTime]);

  return (
    <div
      ref={containerRef}
      className={className}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : 'true'}
      data-ascii-renderer={rendererKind}
      data-ascii-scene={config.scene}
      style={{ position: 'relative', overflow: 'hidden', touchAction: 'pan-y' }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          display: 'block',
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}
