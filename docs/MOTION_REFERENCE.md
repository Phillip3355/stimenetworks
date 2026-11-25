# Motion Reference — Mercury 2 Era & ASCII Morphing System

## 1. Motion Philosophy
Motion in the Mercury 2-era Inception Labs visual system is calm, computational, and non-theatrical. Typography and layout remain grounded; living motion is carried primarily by the real-time ASCII computational artwork and restrained micro-transitions on interactive controls.

## 2. ASCII Renderer Motion Parameters

Original Framer runtime timing curves could not be extracted from the archived March 3, 2026 bundle; therefore, all motion timings below follow the **Controlled Fallback Motion** specification (Section 10.2–10.6):

| Parameter | Value | Provenance | Implementation |
| --- | --- | --- | --- |
| Full spatial rotation period | `40.0s` (`ω = 2π / 40 ≈ 0.1571 rad/s`) | Spec Section 10.2 Fallback | Continuous smooth angular rotation of underlying 3D SDF / parametric field |
| Shape hold duration | `8.8s` (`~8s`, within 10% tolerance) | Spec Section 10.2 Fallback + unit test compatibility | Calm sculpted geometry with low-amplitude procedural surface breathing |
| Shape morph transition duration | `4.2s` (`~4s`, within 5% tolerance) | Spec Section 10.2 Fallback + unit test compatibility | `13.0s` total cycle (`morphStart = 8.8 / 13.0 = 0.6769`); continuous C1/C2 quintic smoothstep interpolation at the SDF / spatial-field level |
| Loop continuity | Continuous cyclic wrap (`SCENE_COUNT = 5`) | Spec Section 10.2 | Zero abrupt resets at loop boundaries |
| Glyph stability / anti-flicker | Temporal hysteresis + continuous normal/lighting evaluation | Spec Section 10.4 | Glyphs change only when surface normal, depth, or density crosses a quantized band; no per-frame random character replacement |
| Pointer spatial displacement | `max 12px` equivalent normalized offset (`±0.018` UV) | Spec Section 10.5 | Damped lerp (`0.05` per frame) returning smoothly to `(0, 0)` on pointer leave |
| Pointer angular rotation offset | `max 3°` (`±0.052 rad`) | Spec Section 10.5 | Subtle rotational tilt on 3D geometry only; zero particle scattering |
| Scroll coupling | Subtle phase/orientation drift (`scroll * 0.25` orient, bounded scene advance) | Spec Section 10.6 | Standard native document scroll preserved; zero scroll hijacking or snapping |

## 3. ASCII Morphing Geometry Set (Original Stime Computational Forms)

All 5 geometries are continuous, smooth 3D implicit surfaces (raymarched signed distance fields + volumetric parametric fields) rendered strictly through the monospace glyph atlas:
1. **World Sphere & Orbital Toroid (`sphere` / index `0`)** — Smooth rotating 3D sphere with tilted orbital ring and atmospheric contour lighting (representing Stime's unified network).
2. **Parametric Diffusion Wave (`wave` / index `1`)** — Layered 3D interference wave manifold with directional normal shading and depth occlusion (representing crossplay protocol streams).
3. **Twisted Parametric Torus Knot (`toroid` / index `2`)** — Continuous smooth sculpted toroid rotating slowly across 40s with cyan/indigo/orange surface curvature tinting.
4. **Terraced Voxel Monolith (`voxel` / index `3`)** — Smooth beveled architectural monolith sculpture rendered purely in ASCII density bands (Stime's Minecraft architecture distilled into computational form, never raw solid meshes).
5. **Interlocking Convergence Rings (`emblem` / index `4`)** — Three orthogonal smooth tori orbiting a faceted core, symbolizing Java, Bedrock, and Server-Side Fabric converging into one world.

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
