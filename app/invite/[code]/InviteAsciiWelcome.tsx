'use client';

import { useEffect, useRef, useState } from 'react';
import useMotionPreference from '../../components/useMotionPreference';
import styles from '../../styles/invite.module.css';
import { INTRO_TIMELINE, MinecraftShaderScene } from './intro/MinecraftShaderScene';
import { loadMinecraftAtlasImages } from './intro/minecraftTextures';

const SCRAMBLE_GLYPHS = '@#%&*+/:;=.?!<>[]{}01█▓▒░';
const SPARK_GLYPHS = ['✦', '✧', '▪', '▫', '+', '◈', '*', '·'];
const RING_GLYPHS = '✦✧◈+*:.';
const PALETTE = ['#4ADE80', '#18C4C3', '#F9A8D4', '#F3C719', '#FAF8F0'];

const STIMEMC_ASCII_ART = [
  '▄█████ ██████ ██ ██▄  ▄██ █████  ██▄  ▄██ ▄█████',
  '██▄▄▄    ██   ██ ██▀██▀██ ██▄▄   ██▀██▀██ ██    ',
  ' ▀▀▀██   ██   ██ ██ ▀▀ ██ ██▀▀   ██ ▀▀ ██ ██    ',
  '█████▀   ██   ██ ██    ██ █████  ██    ██ ▀█████',
];

const EMBLEM_FRAMES = [
  ['  ▄██▄  ', '▄█▀◈▀█▄', '▀█▄◈▄█▀', '  ▀██▀  '],
  ['  ▒██▒  ', '▒█▀◆▀█▒', '▒█▄◆▄█▒', '  ▒██▒  '],
  ['  ░██░  ', '▄█▀✦▀█▄', '▀█▄✦▄█▀', '  ░██░  '],
  ['  ▓██▓  ', '▓█▀◈▀█▓', '▓█▄◈▄█▓', '  ▓██▓  '],
];

function deterministicGlyph(seed: number): string {
  const idx = Math.abs(Math.floor(seed)) % SCRAMBLE_GLYPHS.length;
  return SCRAMBLE_GLYPHS[idx];
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Center-outward cinematic ASCII reveal for the STIMEMC hero logo.
 */
function scrambleAsciiCenterOut(lines: string[], progress: number, frameTick: number): string {
  if (progress >= 1) return lines.join('\n');
  const outLines: string[] = [];
  const rowCount = Math.max(1, lines.length);
  for (let rowIdx = 0; rowIdx < rowCount; rowIdx += 1) {
    const line = lines[rowIdx];
    let out = '';
    const len = line.length;
    const mid = (len - 1) * 0.5;
    for (let col = 0; col < len; col += 1) {
      const ch = line[col];
      if (ch === ' ') {
        out += ' ';
        continue;
      }
      const distFromCenter = Math.abs(col - mid) / Math.max(1, mid);
      const rowOffset = Math.abs(rowIdx - (rowCount - 1) * 0.5) * 0.08;
      const threshold = distFromCenter * 0.72 + rowOffset;
      if (progress >= threshold + 0.14) {
        out += ch;
      } else if (progress >= threshold - 0.16) {
        out += deterministicGlyph(frameTick * 7 + col * 13 + rowIdx * 29);
      } else {
        out += ' ';
      }
    }
    outLines.push(out);
  }
  return outLines.join('\n');
}

interface IntroSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  glyph: string;
  color: string;
  life: number;
  maxLife: number;
}

interface XpMote {
  xFrac: number;
  y: number;
  speed: number;
  swayAmp: number;
  swayPhase: number;
  glyph: string;
  color: string;
  isPetal: boolean;
}

interface FallbackStar {
  x: number;
  y: number;
  z: number;
  color: string;
}

export interface InviteAsciiIntroProps {
  inviterName: string;
  isKorean: boolean;
  onComplete: () => void;
}

export function InviteAsciiIntro({
  inviterName,
  isKorean,
  onComplete,
}: InviteAsciiIntroProps) {
  const reduced = useMotionPreference();

  const overlayRef = useRef<HTMLDivElement>(null);
  const glCanvasRef = useRef<HTMLCanvasElement>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement>(null);
  const whisperRef = useRef<HTMLParagraphElement>(null);

  const revealRef = useRef<HTMLDivElement>(null);
  const logoFrameRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLPreElement>(null);
  const subRef = useRef<HTMLDivElement>(null);

  const completedRef = useRef(false);

  const finish = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };

  useEffect(() => {
    if (reduced) {
      finish();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;

    const glCanvas = glCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!glCanvas || !fxCanvas) return;
    const ctx = fxCanvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    let rafId = 0;
    let disposed = false;
    let timelineMs = 0;
    let lastNow = performance.now();
    let smoothDtMs = 16.67;
    let lastDomUpdate = 0;
    let tickCount = 0;
    let burstTriggered = false;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < 768;

    // Initialize our custom zero-dependency WebGL2 Minecraft + BSL/Complementary Shader Engine
    const glDpr = isMobile
      ? 1
      : Math.min(window.devicePixelRatio || 1, 1.35);
    glCanvas.width = Math.max(2, Math.round(width * glDpr));
    glCanvas.height = Math.max(2, Math.round(height * glDpr));

    const scene3d = MinecraftShaderScene.create(glCanvas, isMobile);
    // Load the official Minecraft 1.21.4 baked PNG atlases and hot-upload immediately (<5ms local!)
    if (scene3d) {
      void loadMinecraftAtlasImages().then((imgs) => {
        if (!disposed && imgs) {
          scene3d.uploadAtlasImages(imgs);
        }
      });
    }

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 768;

      const nextGlDpr = isMobile
        ? 1
        : Math.min(window.devicePixelRatio || 1, 1.35);
      const pw = Math.max(2, Math.round(width * nextGlDpr));
      const ph = Math.max(2, Math.round(height * nextGlDpr));
      glCanvas.width = pw;
      glCanvas.height = ph;
      scene3d?.resize(pw, ph);

      const fxDpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);
      fxCanvas.width = Math.max(1, Math.round(width * fxDpr));
      fxCanvas.height = Math.max(1, Math.round(height * fxDpr));
      ctx.setTransform(fxDpr, 0, 0, fxDpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Fallback starfield (only drawn if WebGL2 context could not be initialized)
    const fallbackStars: FallbackStar[] = scene3d
      ? []
      : Array.from({ length: isMobile ? 36 : 58 }, (_, i) => ({
          x: (((i * 73) % 200) - 100) / 100,
          y: (((i * 131) % 200) - 100) / 100,
          z: 0.18 + ((i * 37) % 100) / 100,
          color: i % 5 === 0 ? '#18C4C3' : i % 7 === 0 ? '#F9A8D4' : '#FAF8F0',
        }));

    // Floating Minecraft XP orbs + drifting sakura petals for Act 5 STIMEMC Reveal
    const xpCount = isMobile ? 22 : 34;
    const xpMotes: XpMote[] = Array.from({ length: xpCount }, (_, i) => {
      const isPetal = i % 3 === 0;
      return {
        xFrac: 0.06 + ((i * 43) % 88) / 100,
        y: (i * 83) % Math.max(300, height),
        speed: isPetal ? -(26 + (i % 4) * 10) : 22 + (i % 5) * 11,
        swayAmp: isPetal ? 18 + (i % 4) * 8 : 9 + (i % 4) * 6,
        swayPhase: i * 1.4,
        glyph: isPetal ? '❀' : i % 3 === 1 ? '✦' : '˚',
        color: isPetal
          ? i % 6 === 0
            ? '#FBCFE8'
            : '#F9A8D4'
          : i % 3 === 1
            ? '#4ADE80'
            : i % 5 === 0
              ? '#F3C719'
              : '#18C4C3',
        isPetal,
      };
    });

    const sparks: IntroSpark[] = [];
    const spawnSupernova = () => {
      sparks.length = 0;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const count = isMobile ? 48 : 76;
      for (let i = 0; i < count; i += 1) {
        const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
        const speed = 140 + Math.random() * (isMobile ? 260 : 460);
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed - 22,
          glyph: i % 5 === 0 ? '❀' : SPARK_GLYPHS[i % SPARK_GLYPHS.length],
          color: PALETTE[i % PALETTE.length],
          life: 0,
          maxLife: 1.05 + Math.random() * 1.05,
        });
      }
    };

    const tick = (now: number) => {
      if (disposed) return;

      const rawDtMs = now - lastNow;
      lastNow = now;
      const clampedRaw = Math.min(48, Math.max(4, rawDtMs));
      // Exponential smoothing prevents single-frame OS/GC hiccups from causing camera micro-stutters
      smoothDtMs = smoothDtMs * 0.65 + clampedRaw * 0.35;
      const dtMs = smoothDtMs;
      const dt = dtMs / 1000;
      timelineMs += dtMs;

      if (timelineMs >= INTRO_TIMELINE.TOTAL_MS) {
        finish();
        return;
      }

      const elapsed = timelineMs;
      const tSec = elapsed / 1000;
      const cx = width * 0.5;
      const cy = height * 0.5;

      if (elapsed >= INTRO_TIMELINE.BURST_MS && !burstTriggered) {
        burstTriggered = true;
        spawnSupernova();
      }

      const exitT =
        elapsed > INTRO_TIMELINE.EXIT_MS
          ? smoothstep(INTRO_TIMELINE.EXIT_MS, INTRO_TIMELINE.TOTAL_MS, elapsed)
          : 0;
      const globalFade = 1 - exitT;

      if (overlayRef.current && elapsed > INTRO_TIMELINE.EXIT_MS) {
        overlayRef.current.style.opacity = globalFade.toFixed(3);
      }

      // 1. Render 3D WebGL2 Minecraft + BSL/Complementary Shader Cherry Grove World
      if (scene3d) {
        scene3d.render(elapsed, dt);
      }

      // 2. Minimal DOM updates (~18Hz, zero React re-renders)
      if (now - lastDomUpdate >= 55) {
        lastDomUpdate = now;
        tickCount += 1;

        // Subtle minimal whisper during Act 1 opening establishing orbit (0.7s – 2.75s)
        if (whisperRef.current) {
          const wAlpha =
            smoothstep(650, 1250, elapsed) * (1 - smoothstep(2350, 2900, elapsed));
          whisperRef.current.style.opacity = wAlpha.toFixed(3);
          whisperRef.current.style.transform = `translate3d(0, ${((1 - wAlpha) * 8).toFixed(1)}px, 0)`;
        }

        // Act 5: STIMEMC Grand Reveal after Supernova Burst (8.02s+)
        const revealAlpha =
          smoothstep(INTRO_TIMELINE.BURST_MS + 40, INTRO_TIMELINE.BURST_MS + 420, elapsed) *
          globalFade;
        const logoScale =
          0.92 +
          smoothstep(INTRO_TIMELINE.BURST_MS + 40, INTRO_TIMELINE.BURST_MS + 720, elapsed) * 0.08;
        if (revealRef.current) {
          revealRef.current.style.opacity = revealAlpha.toFixed(3);
        }
        if (logoFrameRef.current) {
          logoFrameRef.current.style.opacity = revealAlpha.toFixed(3);
          logoFrameRef.current.style.transform = `scale(${logoScale.toFixed(3)})`;
        }

        const decodeProgress = clamp01((elapsed - (INTRO_TIMELINE.BURST_MS + 80)) / 1280);
        if (artRef.current && elapsed >= INTRO_TIMELINE.BURST_MS) {
          artRef.current.textContent = scrambleAsciiCenterOut(
            STIMEMC_ASCII_ART,
            decodeProgress,
            tickCount,
          );
        }

        if (subRef.current) {
          const subAlpha =
            smoothstep(INTRO_TIMELINE.BURST_MS + 880, INTRO_TIMELINE.BURST_MS + 1450, elapsed) *
            globalFade;
          subRef.current.style.opacity = subAlpha.toFixed(3);
          subRef.current.style.transform = `translate3d(0, ${((1 - subAlpha) * 8).toFixed(1)}px, 0)`;
        }
      }

      // 3. Lightweight 2D FX Overlay (Stillness Beat + Supernova Burst + Triple Shockwave + XP Orbs & Sakura Petals)
      ctx.clearRect(0, 0, width, height);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const inSilence =
        elapsed >= INTRO_TIMELINE.SILENCE_MS && elapsed < INTRO_TIMELINE.BURST_MS;

      // Graceful 2D fallback sky if WebGL2 was blocked on a legacy device
      if (!scene3d) {
        const focal = Math.min(width, height) * 0.62;
        const speed = inSilence ? 0.01 : elapsed > INTRO_TIMELINE.DIVE_MS ? 1.8 : 0.14;
        ctx.font = '500 12px "Geist Mono", ui-monospace, monospace';
        for (let i = 0; i < fallbackStars.length; i += 1) {
          const s = fallbackStars[i];
          s.z -= speed * dt;
          if (s.z <= 0.06) s.z = 1.05;
          const sx = cx + (s.x / s.z) * focal * 0.86;
          const sy = cy + (s.y / s.z) * focal * 0.86;
          if (sx < -24 || sx > width + 24 || sy < -24 || sy > height + 24) continue;
          ctx.globalAlpha = globalFade * clamp01(1.15 - s.z) * 0.72;
          ctx.fillStyle = s.color;
          ctx.fillText('✦', sx, sy);
        }
      }

      // Dramatic 0.20s Pre-Burst Stillness Convergence Star (7820ms – 8020ms)
      if (inSilence) {
        const frac =
          (elapsed - INTRO_TIMELINE.SILENCE_MS) /
          (INTRO_TIMELINE.BURST_MS - INTRO_TIMELINE.SILENCE_MS);
        const pulse = 1 - Math.abs(frac * 2 - 1);
        // Subtle soft cyan-white halo ring contracting into the central star
        const haloR = (1 - frac) * (isMobile ? 48 : 74) + 8;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, haloR);
        grad.addColorStop(0, `rgba(224, 255, 254, ${(0.55 + pulse * 0.35).toFixed(3)})`);
        grad.addColorStop(0.45, `rgba(24, 196, 195, ${(0.28 + pulse * 0.2).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(24, 196, 195, 0)');
        ctx.globalAlpha = globalFade;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '700 24px "Geist Mono", ui-monospace, monospace';
        ctx.fillStyle = '#FAF8F0';
        ctx.globalAlpha = globalFade * (0.55 + pulse * 0.45);
        ctx.fillText('✦', cx, cy);
      }

      // Supernova Burst Sparks
      if (sparks.length > 0 && !inSilence) {
        ctx.font = isMobile
          ? '600 13px "Geist Mono", ui-monospace, monospace'
          : '600 15px "Geist Mono", ui-monospace, monospace';
        const drag = Math.pow(0.24, dt);
        for (let i = 0; i < sparks.length; i += 1) {
          const sp = sparks[i];
          sp.life += dt;
          if (sp.life >= sp.maxLife) continue;
          sp.vx *= drag;
          sp.vy = sp.vy * drag + 86 * dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          ctx.globalAlpha = globalFade * Math.max(0, 1 - sp.life / sp.maxLife);
          ctx.fillStyle = sp.color;
          ctx.fillText(sp.glyph, sp.x, sp.y);
        }
      }

      // Act 5: Radiant Arrival Flash + Triple Shockwave Rings + Rising XP Orbs & Falling Sakura Petals
      if (burstTriggered) {
        const burstElapsed = (elapsed - INTRO_TIMELINE.BURST_MS) / 1000;

        if (burstElapsed < 0.28) {
          const flashAlpha = (1 - burstElapsed / 0.28) * 0.34;
          const flashGrad = ctx.createRadialGradient(
            cx,
            cy,
            0,
            cx,
            cy,
            Math.max(width, height) * 0.78,
          );
          flashGrad.addColorStop(0, `rgba(240, 255, 252, ${(flashAlpha * 1.4).toFixed(3)})`);
          flashGrad.addColorStop(0.45, `rgba(74, 222, 180, ${(flashAlpha * 0.72).toFixed(3)})`);
          flashGrad.addColorStop(1, 'rgba(24, 196, 195, 0)');
          ctx.globalAlpha = globalFade;
          ctx.fillStyle = flashGrad;
          ctx.fillRect(0, 0, width, height);
        }

        const ringColors = ['#4ADE80', '#18C4C3', '#F9A8D4'];
        for (let ring = 0; ring < 3; ring += 1) {
          const ringAge = burstElapsed - ring * 0.12;
          if (ringAge > 0 && ringAge < 1.25) {
            const radius = ringAge * (isMobile ? 430 : 740);
            const alpha = Math.max(0, 1 - ringAge / 1.25);
            const points = Math.max(
              20,
              Math.min(isMobile ? 34 : 54, Math.floor(radius * 0.2)),
            );
            ctx.font = `700 ${ring === 0 ? 15 : 12}px "Geist Mono", ui-monospace, monospace`;
            ctx.fillStyle = ringColors[ring];
            ctx.globalAlpha = globalFade * alpha * 0.88;
            const spinDir = ring % 2 === 0 ? 0.42 : -0.36;
            for (let p = 0; p < points; p += 1) {
              const ang = (p / points) * Math.PI * 2 + ringAge * spinDir;
              const gx = cx + Math.cos(ang) * radius;
              const gy = cy + Math.sin(ang) * radius;
              const ch =
                ring === 2 && p % 4 === 0
                  ? '❀'
                  : RING_GLYPHS[(p + Math.floor(ringAge * 10)) % RING_GLYPHS.length];
              ctx.fillText(ch, gx, gy);
            }
          }
        }

        // Calm rising Minecraft XP orbs & softly drifting pink cherry petals behind STIMEMC logo
        const auraFade = smoothstep(
          INTRO_TIMELINE.BURST_MS + 340,
          INTRO_TIMELINE.BURST_MS + 1050,
          elapsed,
        );
        if (auraFade > 0.01) {
          ctx.font = isMobile
            ? '500 12px "Geist Mono", ui-monospace, monospace'
            : '500 13px "Geist Mono", ui-monospace, monospace';
          for (let i = 0; i < xpMotes.length; i += 1) {
            const m = xpMotes[i];
            m.y -= m.speed * dt;
            if (m.speed > 0 && m.y < 24) m.y = height - 24;
            if (m.speed < 0 && m.y > height - 24) m.y = 24;
            const mx = m.xFrac * width + Math.sin(tSec * 1.2 + m.swayPhase) * m.swayAmp;
            const vFade = Math.sin(clamp01(m.y / Math.max(1, height)) * Math.PI);
            ctx.globalAlpha = globalFade * auraFade * vFade * (m.isPetal ? 0.78 : 0.72);
            ctx.fillStyle = m.color;
            ctx.fillText(m.glyph, mx, m.y);
          }
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.documentElement.style.overflow = prevHtmlOverflow;
      scene3d?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, inviterName, isKorean]);

  if (reduced) return null;

  return (
    <div
      ref={overlayRef}
      className={styles.asciiIntroOverlay}
      role="presentation"
      aria-hidden="true"
    >
      <canvas ref={glCanvasRef} className={styles.introGlCanvas} />
      <canvas ref={fxCanvasRef} className={styles.asciiIntroCanvas} />

      {/* Minimal Act 1 Whisper over the moonlit Cherry Grove island */}
      <p ref={whisperRef} className={styles.asciiIntroWhisper} style={{ opacity: 0 }}>
        ✦ {isKorean ? `${inviterName}님의 초대` : `INVITED BY ${inviterName}`} ✦
      </p>

      {/* Act 5: STIMEMC Grand Reveal */}
      <div ref={revealRef} className={styles.asciiIntroCenter} style={{ opacity: 0 }}>
        <div ref={logoFrameRef} className={styles.asciiLogoFrame} style={{ opacity: 0 }}>
          <div className={styles.asciiFrameRule}>
            ╔══════════ ◈ WELCOME TO ◈ ══════════╗
          </div>
          <pre ref={artRef} className={styles.asciiHeroArt}>
            {STIMEMC_ASCII_ART.join('\n')}
          </pre>
          <div className={styles.asciiFrameRule}>
            ╚════════════════════════════════════╝
          </div>
        </div>

        <div ref={subRef} className={styles.asciiIntroSub} style={{ opacity: 0 }}>
          <span className={styles.asciiIntroInviter}>
            ✦ {isKorean ? `${inviterName}님의 초대` : `INVITED BY ${inviterName}`} ✦
          </span>
        </div>
      </div>
    </div>
  );
}

export function AsciiEmblem() {
  const reduced = useMotionPreference();
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => {
      setFrame((prev) => (prev + 1) % EMBLEM_FRAMES.length);
    }, 450);
    return () => window.clearInterval(id);
  }, [reduced]);

  return (
    <div className={styles.asciiEmblemBox} aria-hidden="true">
      <pre className={styles.asciiEmblemArt}>{EMBLEM_FRAMES[frame].join('\n')}</pre>
    </div>
  );
}

export function AsciiScrambleText({
  text,
  triggerKey = 0,
}: {
  text: string;
  triggerKey?: number;
}) {
  const reduced = useMotionPreference();
  const baseRef = useRef<HTMLSpanElement>(null);
  const overlayRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const base = baseRef.current;
    const overlay = overlayRef.current;
    if (!base || !overlay) return;
    if (reduced) {
      base.style.visibility = 'visible';
      overlay.style.display = 'none';
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const duration = 560;
    let lastDraw = 0;

    base.style.visibility = 'hidden';
    overlay.style.display = 'block';

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      if (progress >= 1) {
        base.style.visibility = 'visible';
        overlay.style.display = 'none';
        return;
      }
      if (now - lastDraw >= 45) {
        lastDraw = now;
        const settledCount = Math.floor(progress * text.length);
        let out = '';
        for (let i = 0; i < text.length; i += 1) {
          const ch = text[i];
          if (ch === ' ' || i < settledCount) {
            out += ch;
          } else {
            out += deterministicGlyph(now * 0.04 + i * 19);
          }
        }
        overlay.textContent = out;
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      base.style.visibility = 'visible';
      overlay.style.display = 'none';
    };
  }, [text, triggerKey, reduced]);

  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <span ref={baseRef}>{text}</span>
      <span
        ref={overlayRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          display: 'none',
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      />
    </span>
  );
}

export function InviteAsciiCelebration({ active }: { active: boolean }) {
  const reduced = useMotionPreference();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active || reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let disposed = false;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const isMobile = width < 640;
    const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const particles: IntroSpark[] = [];
    const burstCenters = [
      { delay: 0, x: width * 0.5, y: height * 0.34, count: isMobile ? 28 : 40 },
      { delay: 320, x: width * 0.28, y: height * 0.42, count: isMobile ? 22 : 30 },
      { delay: 620, x: width * 0.72, y: height * 0.38, count: isMobile ? 22 : 30 },
    ];
    const launched = [false, false, false];

    const startTime = performance.now();
    let lastNow = startTime;

    const tick = (now: number) => {
      if (disposed) return;
      const elapsed = now - startTime;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      for (let b = 0; b < burstCenters.length; b += 1) {
        if (!launched[b] && elapsed >= burstCenters[b].delay) {
          launched[b] = true;
          const { x, y, count } = burstCenters[b];
          for (let i = 0; i < count; i += 1) {
            const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
            const speed = 90 + Math.random() * 260;
            particles.push({
              x,
              y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 60,
              glyph: SPARK_GLYPHS[i % SPARK_GLYPHS.length],
              color: PALETTE[(i + b) % PALETTE.length],
              life: 0,
              maxLife: 1.05 + Math.random() * 0.8,
            });
          }
        }
      }

      ctx.clearRect(0, 0, width, height);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 15px "Geist Mono", ui-monospace, monospace';

      const dragX = Math.pow(0.28, dt);
      const dragY = Math.pow(0.35, dt);
      let alive = 0;
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) continue;
        alive += 1;
        p.vx *= dragX;
        p.vy = p.vy * dragY + 170 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillText(p.glyph, p.x, p.y);
      }

      if (elapsed < 3000 && (alive > 0 || elapsed < 700)) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
    };
  }, [active, reduced]);

  if (!active || reduced) return null;

  return <canvas ref={canvasRef} className={styles.asciiCelebrationCanvas} aria-hidden="true" />;
}
