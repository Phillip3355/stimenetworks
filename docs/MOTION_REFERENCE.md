# Motion Reference — Mercury 2 Era & ASCII Morphing System

## 1. Motion Philosophy
Motion in the Mercury 2-era Inception Labs visual system is calm, computational, and non-theatrical. Typography and layout remain grounded; living motion is carried primarily by the real-time ASCII computational artwork and restrained micro-transitions on interactive controls.

## 2. ASCII Renderer Motion Parameters

Original Framer runtime timing curves could not be extracted from the archived March 3, 2026 bundle; therefore, all motion timings below follow the **Controlled Fallback Motion** specification (Section 10.2–10.6):

| Parameter | Value | Provenance | Implementation |
| --- | --- | --- | --- |
| Full spatial rotation period | `22.0s` (`ω = 2π / 22 ≈ 0.2856 rad/s`) | Tuned responsive motion (within calm non-distracting bounds) | Continuous smooth angular rotation of underlying 3D SDF / parametric field |
| Shape hold duration | `4.8s` | Tuned responsive pacing | Calm sculpted geometry with smooth procedural surface breathing |
| Shape morph transition duration | `2.7s` | Tuned responsive pacing | `7.5s` total cycle (`morphStart = 4.8 / 7.5 = 0.64`); continuous C1/C2 quintic smoothstep interpolation at the SDF / spatial-field level |
| Loop continuity | Continuous cyclic wrap (`SCENE_COUNT = 6`; `HERO_MORPH_SEQUENCE = [5, 3, 0, 5, 1, 3, 4, 2]`) | Spec Section 10.2 + Stime MC hero emphasis | Starts on `blocks` (`5`), transitions to `voxel` (`3`), allocates 50% of hero cycle to Minecraft shapes with zero abrupt loop resets |
| Preset speed multipliers | `1.0` across all presets (`hero`, `section`, `editorialLight`, `closingDark`, `ambient`) | Exact 1:1 wall-clock pacing | Prevents double-scaling against `ROTATION_PERIOD_SECONDS = 22.0` and `7.5s` morph cycle so documented `22.0s / 4.8s / 2.7s` timings match real time |
| Persistent hero peripheral blocks | `sdfHeroPersistentBlocks` active when `scene === 'hero-morph'` | Stime MC visual identity (ABC composition) | Two calm beveled voxel clusters (`0.48–0.55 rad/s` gentle bob, `0.18–0.22 rad/s` slow rotation) anchored in upper-right and lower-left hero axes |
| Glyph stability / anti-flicker | Temporal hysteresis + continuous normal/lighting evaluation | Spec Section 10.4 | Glyphs change only when surface normal, depth, or density crosses a quantized band; no per-frame random character replacement |
| Pointer spatial displacement | `max 12px` equivalent normalized offset (`±0.018` UV) | Spec Section 10.5 | Damped lerp (`0.05` per frame) returning smoothly to `(0, 0)` on pointer leave |
| Pointer angular rotation offset | `max 3°` (`±0.052 rad`) | Spec Section 10.5 | Subtle rotational tilt on 3D geometry only; zero particle scattering |
| Scroll coupling | Subtle phase/orientation drift (`scroll * 0.35` orient, bounded scene advance) | Spec Section 10.6 | Standard native document scroll preserved; zero scroll hijacking or snapping |

## 3. ASCII Morphing Geometry Set (Original Stime Computational Forms)

All 6 geometries are continuous, smooth 3D implicit surfaces (raymarched signed distance fields + volumetric parametric fields) rendered strictly through the monospace glyph atlas:
1. **World Sphere & Orbital Voxels (`horizon` / index `0`)** — Smooth rotating 3D sphere with tilted orbital ring, atmospheric contour lighting, and orbiting voxel block satellites.
2. **Parametric Diffusion Wave (`wave` / index `1`)** — Layered 3D interference wave manifold with directional normal shading and depth occlusion (representing native crossplay protocol streams).
3. **Twisted Parametric Torus Knot (`planet` / index `2`)** — Continuous smooth sculpted toroid rotating across a `22.0s` period with cyan/indigo/orange surface curvature tinting.
4. **Terraced Voxel Terrain & Floating Blocks (`voxel` / index `3`)** — Stepped voxel terrain monolith with floating cubic blocks rendered purely in ASCII density bands (Minecraft block-world architecture distilled into computational form, never raw screenshots or pixel UI).
5. **Interlocking Convergence Rings (`emblem` / index `4`)** — Three orthogonal smooth tori orbiting a faceted core, symbolizing Java, Bedrock, and the Rust Native Core converging into one world.
6. **Minecraft Block Totem & Floating Cubes (`blocks` / index `5`)** — Sculpted voxel block totem with recessed creeper-inspired negative-space cutouts, stepped voxel plinth, and orbiting floating cubes rendered purely via SDF raymarching and the monospace glyph atlas.

During transitions between geometry `A` and geometry `B`, morphing happens directly at the **3D signed distance field / surface-field level** (`d = mix(sdfA(p), sdfB(p), smoothBlend)`) with subtle flow advection—preserving spatial continuity and lighting coherence rather than cross-fading static images.

## 4. Character Ramp & Rendering Density

- **Default Character Ramp** (ordered by measured glyph coverage, Section 9.2):
  `" .,:;i!lI+*?xX#%&@"` (18 levels)
- **Desktop Glyph Size**: `8px` CSS (`cellWidth ≈ 4.8px`, `cellHeight ≈ 8.4px`, capped grid for 60 FPS).
- **Mobile Glyph Size**: `6px` CSS (`cellWidth ≈ 3.6px`, `cellHeight ≈ 6.3px`, adaptive column cap for ≥ 30 FPS).
- **Device Pixel Ratio Cap**: `1.5` desktop (`1.25` mobile / low-power).
- **Palette Integration**:
  - On dark surfaces (`#041414` / `#000000`): `#FAF8F0` warm-white lit highlights, `#18C4C3` cyan primary ridges, `#159999` muted teal midtones, `#7674FF` indigo cool shadows, `#F0783D` orange specular accents.
  - On warm paper light surfaces (`#FAF8F0` / `#F5F3EB`): `#2B2A29` dark ink contours, `#159999` teal structures, `#7674FF` indigo accents, `#F0783D` warm orange highlights.

## 5. UI Micro-Transitions & Reduced Motion
- **Buttons & Links**: `180ms ease` background, color, border-color, and subtle `2px` arrow translation. Zero elastic/spring physics, zero scale-up zooms, zero 3D card tilts.
- **Mobile Navigation Drawer**: `240ms cubic-bezier(0.22, 1, 0.36, 1)` vertical slide + `180ms` backdrop opacity.
- **Disclosures**: `220ms` expand/collapse (`AnimatedDisclosure`).
- **`prefers-reduced-motion: reduce`**:
  - Disables all continuous ASCII animation loops and renders a crisp, deterministic high-resolution single frame (`staticTime`) preserving identical hero & section visual composition.
  - Disables CSS transitions, scroll reveals, and smooth scrolling so all controls remain immediately responsive.
- **Lifecycle & Power Efficiency**:
  - `IntersectionObserver` suspends `requestAnimationFrame` when off-screen.
  - `document.visibilitychange` pauses rendering when the tab is hidden.
  - Adaptive quality step-down if frame delta exceeds `26ms` repeatedly.
  - Clean GPU resource disposal (`deleteTexture`, `deleteBuffer`, `deleteProgram`) on unmount.
