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
import { ASCII_FRAGMENT_SHADER, ASCII_VERTEX_SHADER } from './asciiShaders.mjs';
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
  program: WebGLProgram;
  buffer: WebGLBuffer;
  texture: WebGLTexture;
  uniforms: {
    atlas: WebGLUniformLocation | null;
    glyphCount: WebGLUniformLocation | null;
    grid: WebGLUniformLocation | null;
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
}

function buildGlyphAtlas(charset: string): HTMLCanvasElement {
  const tileW = 48;
  const tileH = 72;
  const atlas = document.createElement('canvas');
  atlas.width = tileW * charset.length;
  atlas.height = tileH;
  const ctx = atlas.getContext('2d');
  if (!ctx) return atlas;

  ctx.clearRect(0, 0, atlas.width, atlas.height);
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 48px "Geist Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < charset.length; i++) {
    ctx.fillText(charset[i], i * tileW + tileW * 0.5, tileH * 0.52);
  }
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

  const vs = compileShader(gl, gl.VERTEX_SHADER, ASCII_VERTEX_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, ASCII_FRAGMENT_SHADER);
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
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const buffer = gl.createBuffer();
  if (!buffer) {
    gl.deleteProgram(program);
    return null;
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );

  const posLoc = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const texture = gl.createTexture();
  if (!texture) {
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    return null;
  }

  const atlasCanvas = buildGlyphAtlas(charset);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);

  return {
    gl,
    program,
    buffer,
    texture,
    uniforms: {
      atlas: gl.getUniformLocation(program, 'u_atlas'),
      glyphCount: gl.getUniformLocation(program, 'u_glyphCount'),
      grid: gl.getUniformLocation(program, 'u_grid'),
      resolution: gl.getUniformLocation(program, 'u_resolution'),
      time: gl.getUniformLocation(program, 'u_time'),
      fromScene: gl.getUniformLocation(program, 'u_fromScene'),
      toScene: gl.getUniformLocation(program, 'u_toScene'),
      blend: gl.getUniformLocation(program, 'u_blend'),
      dissolve: gl.getUniformLocation(program, 'u_dissolve'),
      mouse: gl.getUniformLocation(program, 'u_mouse'),
      scroll: gl.getUniformLocation(program, 'u_scroll'),
      brightness: gl.getUniformLocation(program, 'u_brightness'),
      safeZone: gl.getUniformLocation(program, 'u_safeZone'),
      lightMode: gl.getUniformLocation(program, 'u_lightMode'),
      heroBlocks: gl.getUniformLocation(program, 'u_heroBlocks'),
      baseTint: gl.getUniformLocation(program, 'u_baseTint'),
      accentTint: gl.getUniformLocation(program, 'u_accentTint'),
      indigoTint: gl.getUniformLocation(program, 'u_indigoTint'),
      orangeTint: gl.getUniformLocation(program, 'u_orangeTint'),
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
    let rafId = 0;
    let initTimer = 0;
    let isVisible = true;
    let isTabVisible = typeof document !== 'undefined' ? document.visibilityState !== 'hidden' : true;
    let qualityStep = 0;
    let slowFrames = 0;
    let lastTimestamp = 0;
    let elapsed = staticTime;

    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
    let scrollProgress = 0;

    let webgl: WebGLState | null = null;
    let ctx2d: CanvasRenderingContext2D | null = null;

    const getMetrics = () => {
      const rect = container.getBoundingClientRect();
      const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { deviceMemory?: number }) : undefined;
      return {
        rect,
        grid: computeAdaptiveGrid(
          {
            width: rect.width || window.innerWidth,
            height: rect.height || window.innerHeight,
            devicePixelRatio: window.devicePixelRatio || 1,
            hardwareConcurrency: nav?.hardwareConcurrency,
            deviceMemory: nav?.deviceMemory,
            qualityStep,
          },
          config,
        ),
      };
    };

    const syncCanvasSize = () => {
      const { rect, grid } = getMetrics();
      const targetW = Math.max(1, Math.round((rect.width || window.innerWidth) * grid.dpr));
      const targetH = Math.max(1, Math.round((rect.height || window.innerHeight) * grid.dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      if (webgl) {
        webgl.gl.viewport(0, 0, targetW, targetH);
      }
      return { targetW, targetH, grid };
    };

    const drawFrame = (timeSeconds: number) => {
      const { targetW, targetH, grid } = syncCanvasSize();
      const morph = computeMorphPhase(timeSeconds, config.scene, scrollProgress);

      if (webgl) {
        const { gl, program, uniforms } = webgl;
        gl.useProgram(program);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, webgl.texture);
        gl.uniform1i(uniforms.atlas, 0);
        gl.uniform1f(uniforms.glyphCount, config.charset.length);
        gl.uniform2f(uniforms.grid, grid.cols, grid.rows);
        gl.uniform2f(uniforms.resolution, targetW, targetH);
        gl.uniform1f(uniforms.time, timeSeconds);
        gl.uniform1f(uniforms.fromScene, morph.fromScene);
        gl.uniform1f(uniforms.toScene, morph.toScene);
        gl.uniform1f(uniforms.blend, morph.blend);
        gl.uniform1f(uniforms.dissolve, morph.dissolve);
        gl.uniform2f(uniforms.mouse, pointer.x, pointer.y);
        gl.uniform1f(uniforms.scroll, scrollProgress);
        gl.uniform1f(uniforms.brightness, config.brightness);
        gl.uniform1f(uniforms.safeZone, safeZoneIndex(config.safeZone));
        gl.uniform1f(uniforms.lightMode, config.palette === 'light' ? 1.0 : 0.0);
        gl.uniform1f(uniforms.heroBlocks, config.scene === 'hero-morph' ? 1.0 : 0.0);
        gl.uniform3f(uniforms.baseTint, config.baseTint[0], config.baseTint[1], config.baseTint[2]);
        gl.uniform3f(uniforms.accentTint, config.accentTint[0], config.accentTint[1], config.accentTint[2]);
        gl.uniform3f(uniforms.indigoTint, config.indigoTint[0], config.indigoTint[1], config.indigoTint[2]);
        gl.uniform3f(uniforms.orangeTint, config.orangeTint[0], config.orangeTint[1], config.orangeTint[2]);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        return;
      }

      if (ctx2d) {
        renderAsciiFrame2D(
          ctx2d,
          targetW,
          targetH,
          grid,
          config,
          timeSeconds,
          pointer.x,
          pointer.y,
          scrollProgress,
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
      if (disposed || !isVisible || !isTabVisible || reduceMotion) {
        stopLoop();
        return;
      }

      if (lastTimestamp === 0) {
        lastTimestamp = now;
      }
      const deltaMs = Math.min(64, Math.max(0, now - lastTimestamp));
      lastTimestamp = now;

      if (deltaMs > 26 && qualityStep < 2) {
        slowFrames += 1;
        if (slowFrames >= 24) {
          qualityStep += 1;
          slowFrames = 0;
        }
      } else if (slowFrames > 0) {
        slowFrames = Math.max(0, slowFrames - 1);
      }

      elapsed += (deltaMs / 1000) * config.speed;
      pointer.x += (pointer.targetX - pointer.x) * 0.05;
      pointer.y += (pointer.targetY - pointer.y) * 0.05;

      drawFrame(elapsed);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (disposed || reduceMotion || !isVisible || !isTabVisible || rafId) return;
      rafId = requestAnimationFrame(tick);
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      stopLoop();
      webgl = null;
      ctx2d = canvas.getContext('2d');
      setRendererKind(reduceMotion ? 'static' : 'canvas2d');
      if (ctx2d) {
        drawFrame(elapsed);
        startLoop();
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!config.interactive || reduceMotion) return;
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
      scrollProgress = Math.max(0, Math.min(1.5, window.scrollY / maxScroll));
    };

    const onVisibilityChange = () => {
      isTabVisible = document.visibilityState !== 'hidden';
      if (isTabVisible) startLoop();
      else stopLoop();
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries.some((entry) => entry.isIntersecting);
              if (isVisible) {
                if (reduceMotion) drawFrame(staticTime);
                else startLoop();
              } else {
                stopLoop();
              }
            },
            { rootMargin: '120px 0px 120px 0px', threshold: 0.01 },
          )
        : null;

    observer?.observe(container);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (!disposed) drawFrame(reduceMotion ? staticTime : elapsed);
          })
        : null;
    resizeObserver?.observe(container);

    canvas.addEventListener('webglcontextlost', onContextLost, false);
    document.addEventListener('visibilitychange', onVisibilityChange);
    if (config.interactive) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }
    if (config.scrollLinked) {
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    initTimer = window.setTimeout(() => {
      if (disposed) return;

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
    }, 0);

    return () => {
      disposed = true;
      window.clearTimeout(initTimer);
      stopLoop();
      observer?.disconnect();
      resizeObserver?.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost, false);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);

      if (webgl) {
        const { gl, program, buffer, texture } = webgl;
        gl.deleteTexture(texture);
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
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
      style={{ position: 'relative', overflow: 'hidden' }}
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
